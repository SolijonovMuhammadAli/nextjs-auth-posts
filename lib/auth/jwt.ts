import jwt from "jsonwebtoken";
import type { JWTPayload, UserRole } from "@/lib/types";
import { AuthenticationError } from "@/lib/errors";

// ==========================================
// JWT CONFIGURATION
// ==========================================

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "7d";

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

// ==========================================
// TOKEN GENERATION
// ==========================================

export function generateToken(payload: {
  sub: string;
  email: string;
  role: UserRole;
}): string {
  return jwt.sign(payload, JWT_SECRET!, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    issuer: "nextjs-auth-posts",
    audience: "web-client",
  });
}

// ==========================================
// TOKEN VERIFICATION
// ==========================================

export function verifyToken(token: string): JWTPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET!, {
      issuer: "nextjs-auth-posts",
      audience: "web-client",
    }) as JWTPayload;

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AuthenticationError("Token has expired, please login again");
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AuthenticationError("Invalid token");
    }
    throw new AuthenticationError("Token verification failed");
  }
}

// ==========================================
// DECODE WITHOUT VERIFICATION (middleware use only)
// ==========================================

export function decodeToken(token: string): JWTPayload | null {
  try {
    return jwt.decode(token) as JWTPayload;
  } catch {
    return null;
  }
}
