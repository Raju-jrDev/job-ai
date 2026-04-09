import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserLite } from "@/lib/user";

export async function GET() {
  const user = await getUserLite();

  const [resumes, coverLetters, applications] = await Promise.all([
    prisma.resume.count({ where: { userId: user.id } }),
    prisma.coverLetter.count({ where: { userId: user.id } }),
    prisma.jobApplication.count({ where: { userId: user.id } }),
  ]);

  const profileComplete =
    !!user.firstName && !!user.email && !!user.summary;

  return NextResponse.json({
    resumes,
    coverLetters,
    applications,
    profileComplete,
  });
}
