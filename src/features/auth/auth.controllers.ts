import type { Request, Response } from "express";

import { signUpSchema, signInSchema } from "./auth.schemas.js";
import type { AuthenticatedRequest } from "./auth.types.js";
import { hashPassword, comparePassword } from "../../lib/bcrypt.js";
import { signToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import { BadRequestError, UnauthorizedError } from "../../utils/error.js";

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
