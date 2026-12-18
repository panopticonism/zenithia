import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      // Set by auth, so only defined on routes that use it.
      userId: string;
    }
  }
}

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) {
    res.status(403).send("A token is required for authentication");
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_TOKEN_KEY as string);
    if (typeof decoded === "string" || typeof decoded.id !== "string") {
      throw new Error("The token has no user id.");
    }
    req.userId = decoded.id;
  } catch (err) {
    res.status(400).json({ error: "Invalid token, auth denied." });
    return;
  }
  next();
};
