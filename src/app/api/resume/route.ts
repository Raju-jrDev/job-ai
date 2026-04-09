import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUser } from "@/lib/user";
import { generateWithAI, PROMPTS } from "@/lib/ai/gemini";

export async function POST(req: NextRequest) {
  const { jobDescription, action } = await req.json();

  const user = await getUser();
  if (!user.firstName && !user.email) {
    return NextResponse.json({ error: "Profile not found. Please complete your profile first." }, { status: 400 });
  }

  const profileStr = JSON.stringify({
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    phone: user.phone,
    location: user.location,
    linkedIn: user.linkedIn,
    github: user.github,
    summary: user.summary,
    education: user.education,
    experience: user.experience.map((exp) => ({
      ...exp,
      bulletPoints: (() => { try { return JSON.parse(exp.bulletPoints); } catch { return [exp.bulletPoints]; } })(),
    })),
    skills: user.skills.map((s) => s.name),
    projects: user.projects,
  }, null, 2);

  try {
    if (action === "tailor") {
      const prompt = PROMPTS.tailorResume(profileStr, jobDescription);
      const response = await generateWithAI(prompt);

      let parsed;
      try {
        const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, response];
        parsed = JSON.parse(jsonMatch[1] || response);
      } catch {
        parsed = { error: "Failed to parse AI response", raw: response };
      }

      const resume = await prisma.resume.create({
        data: {
          userId: user.id,
          title: `Resume for ${parsed.tailoredExperience?.[0]?.title || "Job Application"}`,
          content: JSON.stringify(parsed),
          jobDescription,
          matchScore: parsed.matchScore || 0,
        },
      });

      return NextResponse.json({ ...parsed, id: resume.id });
    }

    if (action === "extract") {
      const prompt = PROMPTS.extractJobDetails(jobDescription);
      const response = await generateWithAI(prompt);
      let parsed;
      try {
        const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, response];
        parsed = JSON.parse(jsonMatch[1] || response);
      } catch {
        parsed = { error: "Failed to parse", raw: response };
      }
      return NextResponse.json(parsed);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Resume API error:", error);
    return NextResponse.json({ error: "AI generation failed. Check your GEMINI_API_KEY." }, { status: 500 });
  }
}

export async function GET() {
  const user = await getUser();

  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json(resumes);
}
