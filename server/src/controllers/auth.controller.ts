
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { authConfig } from "../config/auth.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { generateToken } from "../utils/jwt.js";
import { AdminRegisterInput, LoginInput } from "../validators/auth.validator.js";

/**
 * Register the first Admin account.
 *
 * Public registration is disabled once an Admin exists.
 */
export const registerAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password } =
      req.body as AdminRegisterInput;

    // Check whether an Admin account already exists.
    const existingAdmin = await prisma.user.findFirst({
      where: {
        role: "ADMIN",
      },
      select: {
        id: true,
      },
    });

    if (existingAdmin) {
      res.status(403).json({
        success: false,
        message: "Admin registration is no longer available.",
      });
      return;
    }

    // Check whether the email is already registered.
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    // Hash the password before saving it.
    const hashedPassword = await hashPassword(password);

    // Create the first Admin account.
    const admin = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "ADMIN",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        tokenVersion: true,
        createdAt: true,
      },
    });

    // Generate JWT token with the current token version.
    const token = generateToken({
      userId: admin.id,
      email: admin.email,
      role: admin.role,
      tokenVersion: admin.tokenVersion,
    });

    // Store JWT in an HTTP-only cookie.
    res.cookie(authConfig.cookieName, token, {
      ...authConfig.cookieOptions,
    });

    res.status(201).json({
      success: true,
      message: "Admin account created successfully.",
      data: {
        user: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          isActive: admin.isActive,
          createdAt: admin.createdAt,
        },
      },
    });
  } catch (error) {
    // Handle duplicate email errors.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    console.error("Admin registration error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while creating the Admin account.",
    });
  }
};

// Login existing user
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body as LoginInput;

    // Find user by email.
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    // Check whether the account is active.
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact the Admin.",
      });
      return;
    }

    // Compare entered password with stored password hash.
    const isPasswordValid = await comparePassword(
      password,
      user.password
    );

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    // Generate JWT with the current token version.
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });

    // Set HTTP-only cookie.
    res.cookie(authConfig.cookieName, token, {
      ...authConfig.cookieOptions,
    });

    // Return user details without password or token version.
    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "User account not found or inactive.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User details fetched successfully.",
      data: { user },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

export const logout = (
  _req: Request,
  res: Response
): void => {
  res.clearCookie(authConfig.cookieName, {
    ...authConfig.cookieOptions,
  });

  res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
};
