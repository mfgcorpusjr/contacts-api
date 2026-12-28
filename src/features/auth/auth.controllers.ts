import type { Request, Response } from "express";

import { signUpSchema, signInSchema } from "./auth.schemas.js";
import type { AuthenticatedRequest } from "./auth.types.js";
import { hashPassword, comparePassword } from "../../lib/bcrypt.js";
import { signToken, verifyToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "../../utils/error.js";
import { success } from "zod";

export const signUp = async (req: Request, res: Response) => {
  const { email, password, name } = signUpSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new BadRequestError("Email already exists.");
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  const accessToken = signToken({ id: user.id }, { expiresIn: "1m" });
  const refreshToken = signToken({ id: user.id }, { expiresIn: "30d" });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });

  res.status(201).json({
    success: true,
    data: {
      user,
      accessToken,
    },
  });
};

export const signIn = async (req: Request, res: Response) => {
  const { email, password } = signInSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  const isValidPassword = await comparePassword(password, user.password);

  if (!isValidPassword) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  const accessToken = signToken({ id: user.id }, { expiresIn: "1m" });
  const refreshToken = signToken({ id: user.id }, { expiresIn: "30d" });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      accessToken,
    },
  });
};

export const signOut = async (req: AuthenticatedRequest, res: Response) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  res.json({
    success: true,
    message: "Signed out.",
  });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    throw new UnauthorizedError("Refresh token is required.");
  }

  let id: string;

  try {
    const jwtPayload = verifyToken(refreshToken);

    id = jwtPayload.id;
  } catch (error) {
    throw new UnauthorizedError("Invalid or expired refresh token.");
  }

  const user = await prisma.user.findUnique({
    select: {
      id: true,
      email: true,
      name: true,
    },
    where: {
      id,
    },
  });

  if (!user) {
    throw new UnauthorizedError("Invalid refresh token.");
  }

  const newAccessToken = signToken({ id }, { expiresIn: "1m" });
  const newRefreshToken = signToken({ id }, { expiresIn: "30d" });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });

  res.json({
    success: true,
    data: newAccessToken,
  });
};

export const me = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.user!;

  const user = await prisma.user.findUnique({
    select: {
      id: true,
      email: true,
      name: true,
    },
    where: {
      id,
    },
  });

  if (!user) {
    throw new NotFoundError("No user found.");
  }

  res.json({
    success: true,
    data: user,
  });
};
