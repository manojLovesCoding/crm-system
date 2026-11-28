
import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/database.js";
import { authConfig } from "../config/auth.js";
import { verifyToken } from "../utils/jwt.js";

type UserRole = "ADMIN" | "SALES_REP";

/**
 * Authenticate users using the JWT stored in an HTTP-only cookie.
 * Also verifies the user's current database status and token version.
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.cookies?.[authConfig.cookieName];

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Authentication required. Please log in.",
    });
    return;
  }

  // Verify the JWT.
  let payload;

  try {
    payload = verifyToken(token);
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token. Please log in again.",
    });
    return;
  }

  // Validate the required JWT payload fields.
  if (
    typeof payload.userId !== "string" ||
    typeof payload.email !== "string" ||
    !["ADMIN", "SALES_REP"].includes(payload.role) ||
    !Number.isInteger(payload.tokenVersion) ||
    payload.tokenVersion < 0
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
    return;
  }

  try {
    // Retrieve the user's current database information.
    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        tokenVersion: true,
      },
    });

    // Reject tokens belonging to deleted users.
    if (!user) {
      res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
      return;
    }

    // Reject deactivated accounts.
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact the Admin.",
      });
      return;
    }

    // Reject tokens issued before a password or security change.
    if (payload.tokenVersion !== user.tokenVersion) {
      res.status(401).json({
        success: false,
        message: "Your session has expired. Please log in again.",
      });
      return;
    }

    // Ensure the token's identity information is still current.
    if (
      payload.email !== user.email ||
      payload.role !== user.role
    ) {
      res.status(401).json({
        success: false,
        message: "Your session is no longer valid. Please log in again.",
      });
      return;
    }

    // Attach verified user information to the request.
    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify authentication. Please try again.",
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
