import jwt from "jsonwebtoken";

import type { JWTPayload } from "../features/auth/auth.types.js";

export const signToken = (payload: JWTPayload, options: jwt.SignOptions) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, options);
};
