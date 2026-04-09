import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUser } from "@/lib/user";
import { generateWithAI, PROMPTS } from "@/lib/ai/gemini";

export async function POST(req: NextRequest) {
  const { jobDescription, tone } = await req.json();

  const user = await getUser();

  const profileStr = JSON.stringify({
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    summary: user.summary,
    experience: user.experience.map((exp) => ({
      ...exp,
      bulletPoints: (() => { try { return JSON.parse(exp.bulletPoints); } catch { return [exp.bulletPoints]; } })(),
    })),
    skills: user.skills.map((s) => s.name),
    education: user.education,
    projects: user.projects,
  }, null, 2);

  try {
    const prompt = PROMPTS.generateCoverLetter(profileStr, jobDescription, tone || "professional");
    const content = await generateWithAI(prompt);

    const coverLetter = await prisma.coverLetter.create({
      data: {
        userId: user.id,
        title: `Cover Letter - ${tone || "professional"}`,
        content,
        jobDescription,
        tone: tone || "professional",
      },
    });

    return NextResponse.json({ content, id: coverLetter.id });
  } catch (error) {
    console.error("Cover letter error:", error);
    return NextResponse.json({ error: "Failed to generate cover letter." }, { status: 500 });
  }
}

export async function GET() {
  const user = await getUser();

  const letters = await prisma.coverLetter.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json(letters);
}
