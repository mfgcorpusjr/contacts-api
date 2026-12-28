import type { Response } from "express";

import { createContactSchema } from "./contact.schemas.js";
import type { AuthenticatedRequest } from "../auth/auth.types.js";
import { prisma } from "../../lib/prisma.js";

export const createContact = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const data = createContactSchema.parse(req.body);

  const contact = await prisma.contact.create({
    data: {
      ...data,
      phone: data.phone || null,
      address: data.address || null,
      userId: req.user!.id,
    },
  });

  res.status(201).json({
    success: true,
    data: contact,
  });
};
