import { revalidatePath, revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/db/connect';
import Post from '@/lib/db/models/Post';
import { requireAuth, checkOwnership } from '@/lib/auth/session';
import { ValidationError, NotFoundError } from '@/lib/errors';
import { CreatePostSchema, UpdatePostSchema } from '@/lib/validators';
import type { IPost, PaginatedResult, PaginationParams } from '@/lib/types';

// ==========================================
// POST SERVICE
// ==========================================

export class PostService {
  // ----------------------------------------
  // GET ALL POSTS (public, paginated)
  // ----------------------------------------

  static async getPosts(
    params: PaginationParams = {}
  ): Promise<PaginatedResult<IPost>> {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(50, Math.max(1, params.limit ?? 10));
    const skip = (page - 1) * limit;

    await connectDB();

    const [posts, total] = await Promise.all([
      Post.find({ published: true })
        .populate('author', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments({ published: true }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: posts as unknown as IPost[],
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  // ----------------------------------------
  // GET SINGLE POST
  // ----------------------------------------

  static async getPost(id: string): Promise<IPost> {
    await connectDB();

    const post = await Post.findById(id)
      .populate('author', 'name email')
      .lean();

    if (!post) {
      throw new NotFoundError('Post');
    }

    return post as unknown as IPost;
  }

  // ----------------------------------------
  // GET USER'S OWN POSTS
  // ----------------------------------------

  static async getUserPosts(userId: string): Promise<IPost[]> {
    await connectDB();

    const posts = await Post.find({ author: userId })
      .sort({ createdAt: -1 })
      .lean();

    return posts as unknown as IPost[];
  }

  // ----------------------------------------
  // CREATE POST (auth required)
  // ----------------------------------------

  static async createPost(rawData: unknown): Promise<IPost> {
    // Verify authentication
    const session = await requireAuth();

    // Validate input
    const parsed = CreatePostSchema.safeParse(rawData);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const [field, errors] of Object.entries(
        parsed.error.flatten().fieldErrors
      )) {
        if (errors) fieldErrors[field] = errors;
      }
      throw new ValidationError('Validation failed', fieldErrors);
    }

    await connectDB();

    const post = await Post.create({
      ...parsed.data,
      author: session.id,
    });

    // Revalidate the posts listing and user dashboard
    revalidateTag('posts');
    revalidatePath('/dashboard');
    revalidatePath('/');

    return post.toJSON() as unknown as IPost;
  }

  // ----------------------------------------
  // UPDATE POST (owner or admin)
  // ----------------------------------------

  static async updatePost(id: string, rawData: unknown): Promise<IPost> {
    const session = await requireAuth();

    // Validate input
    const parsed = UpdatePostSchema.safeParse(rawData);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const [field, errors] of Object.entries(
        parsed.error.flatten().fieldErrors
      )) {
        if (errors) fieldErrors[field] = errors;
      }
      throw new ValidationError('Validation failed', fieldErrors);
    }

    await connectDB();

    // Fetch post first to check ownership
    const existingPost = await Post.findById(id);
    if (!existingPost) {
      throw new NotFoundError('Post');
    }

    // Check ownership — throws AuthorizationError if unauthorized
    checkOwnership(session, existingPost.author.toString());

    const updated = await Post.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    )
      .populate('author', 'name email')
      .lean();

    // Revalidate
    revalidateTag('posts');
    revalidateTag(`post-${id}`);
    revalidatePath(`/posts/${id}`);
    revalidatePath('/dashboard');

    return updated as unknown as IPost;
  }

  // ----------------------------------------
  // DELETE POST (owner or admin)
  // ----------------------------------------

  static async deletePost(id: string): Promise<void> {
    const session = await requireAuth();

    await connectDB();

    const existingPost = await Post.findById(id);
    if (!existingPost) {
      throw new NotFoundError('Post');
    }

    // Check ownership
    checkOwnership(session, existingPost.author.toString());

    await Post.findByIdAndDelete(id);

    // Revalidate
    revalidateTag('posts');
    revalidatePath('/dashboard');
    revalidatePath('/');
  }
}
