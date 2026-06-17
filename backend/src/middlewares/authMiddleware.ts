import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

type AuthTokenPayload = JwtPayload & {
  userId: string;
  role: "admin" | "user";
};

const getTokenFromRequest = (req: Request) => {
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  return req.cookies?.token;
};

const protect = (req: Request, res: Response, next: NextFunction) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({ message: "Authentication token is required" });
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({ message: "Server authentication is not configured" });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    if (
      typeof decoded === "string" ||
      !("userId" in decoded) ||
      !("role" in decoded)
    ) {
      return res.status(401).json({ message: "Invalid authentication token" });
    }

    const payload = decoded as AuthTokenPayload;
    req.user = {
      id: payload.userId,
      role: payload.role,
    };

    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid authentication token" });
  }
};

export { protect };
