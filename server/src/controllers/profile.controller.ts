import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function getProfile(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      profile: true
    }
  });

  res.json({ user });
}

export async function updateProfile(req: Request, res: Response) {
  const profile = await prisma.profile.upsert({
    where: { userId: req.user!.id },
    create: {
      userId: req.user!.id,
      ...req.body
    },
    update: req.body
  });

  res.json({ profile });
}
