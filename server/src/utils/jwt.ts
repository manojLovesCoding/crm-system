
import jwt from "jsonwebtoken";
import { authConfig } from "../config/auth.js";

export interface JwtPayload {
  userId: string;
  email: string;
  role: "ADMIN" | "SALES_REP";
  tokenVersion: number;
}

/**
 * Generate a JWT token for an authenticated user.
 */
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, authConfig.jwtSecret, {
    expiresIn: authConfig.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

/**
 * Verify a JWT token and return its payload.
 */
export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, authConfig.jwtSecret) as JwtPayload;
};
