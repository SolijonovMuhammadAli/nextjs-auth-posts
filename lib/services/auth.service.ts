import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db/connect';
import User from '@/lib/db/models/User';
import { generateToken } from '@/lib/auth/jwt';
import { setAuthCookie, deleteAuthCookie } from '@/lib/auth/cookies';
import { ValidationError, ConflictError, AuthenticationError } from '@/lib/errors';
import { RegisterSchema, LoginSchema } from '@/lib/validators';
import type { AuthSession } from '@/lib/types';

const SALT_ROUNDS = 12;

// ==========================================
// AUTH SERVICE
// ==========================================

export class AuthService {
  // ----------------------------------------
  // REGISTER
  // ----------------------------------------

  static async register(rawData: unknown): Promise<AuthSession> {
    // Validate input
    const parsed = RegisterSchema.safeParse(rawData);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const [field, errors] of Object.entries(
        parsed.error.flatten().fieldErrors
      )) {
        if (errors) fieldErrors[field] = errors;
      }
      throw new ValidationError('Validation failed', fieldErrors);
    }

    const { name, email, password } = parsed.data;

    await connectDB();

    // Check for existing user
    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'user',
    });

    // Generate JWT
    const token = generateToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Set httpOnly cookie
    await setAuthCookie(token);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    };
  }

  // ----------------------------------------
  // LOGIN
  // ----------------------------------------

  static async login(rawData: unknown): Promise<AuthSession> {
    // Validate input
    const parsed = LoginSchema.safeParse(rawData);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const [field, errors] of Object.entries(
        parsed.error.flatten().fieldErrors
      )) {
        if (errors) fieldErrors[field] = errors;
      }
      throw new ValidationError('Validation failed', fieldErrors);
    }

    const { email, password } = parsed.data;

    await connectDB();

    // Find user — explicitly include password (it's select: false)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      // Use same error message to prevent email enumeration
      throw new AuthenticationError('Invalid email or password');
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate JWT
    const token = generateToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Set httpOnly cookie
    await setAuthCookie(token);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    };
  }

  // ----------------------------------------
  // LOGOUT
  // ----------------------------------------

  static async logout(): Promise<void> {
    await deleteAuthCookie();
  }
}
