import { Request, Response, NextFunction } from "express";
import { authConfig } from "../config/auth.js";
import { verifyToken } from "../utils/jwt.js";

type UserRole = "ADMIN" | "SALES_REP";

/**
 * Authenticate users using the JWT stored in an HTTP-only cookie.
 */
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = req.cookies?.[authConfig.cookieName];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    const payload = verifyToken(token);

    // Validate the required payload fields.
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      !["ADMIN", "SALES_REP"].includes(payload.role)
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    req.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token. Please log in again.",
    });
  }
};

/**
 * Authorize users based on their roles.
 * Must be used after authenticate middleware.
 */
export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
      return;
    }

    next();
  };
};