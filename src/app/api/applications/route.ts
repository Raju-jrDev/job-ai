import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserLite } from "@/lib/user";

export async function GET() {
  const user = await getUserLite();
  const applications = await prisma.jobApplication.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(applications);
}

export async function POST(req: NextRequest) {
  const user = await getUserLite();
  const body = await req.json();

  const application = await prisma.jobApplication.create({
    data: {
      userId: user.id,
      company: body.company || "",
      role: body.role || "",
      status: body.status || "saved",
      jobUrl: body.jobUrl || "",
      jobDescription: body.jobDescription || "",
      notes: body.notes || "",
      appliedDate: body.appliedDate || "",
    },
  });

  return NextResponse.json(application);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...data } = body;

  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const application = await prisma.jobApplication.update({
    where: { id },
    data,
  });

  return NextResponse.json(application);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  await prisma.jobApplication.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
