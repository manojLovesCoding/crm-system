import "dotenv/config";

declare const process: {
  env: Record<string, string | undefined>;
};

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is not configured in the environment variables.");
}

export const authConfig = {
  jwtSecret,

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",

  cookieName: "crm_token",

  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production"
        ? ("none" as const)
        : ("lax" as const),
    path: "/",
  },
};
