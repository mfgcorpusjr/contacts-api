import type { Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./auth.types.js";
import { verifyToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import { UnauthorizedError } from "../../utils/error.js";

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new UnauthorizedError("Access token is required."));
  }

  const [scheme, token] = authorization.split(" ") || [];

  if (scheme !== "Bearer" || !token) {
    return next(new UnauthorizedError("Access token is required."));
  }

  let id: string;

  try {
    const jwtPayload = verifyToken(token);

    id = jwtPayload.id;
  } catch (error) {
    return next(new UnauthorizedError("Invalid or expired access token."));
  }

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    return next(new UnauthorizedError("Invalid access token."));
  }

  req.user = {
    id,
  };

  next();
};
