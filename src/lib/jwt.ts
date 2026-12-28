import jwt from "jsonwebtoken";

import type { JWTPayload } from "../features/auth/auth.types.js";

export const signToken = (payload: JWTPayload, options: jwt.SignOptions) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, options);
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
};
