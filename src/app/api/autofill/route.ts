import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/user";
import { generateWithAI, PROMPTS } from "@/lib/ai/gemini";

export async function POST(req: NextRequest) {
  const { question, jobDescription } = await req.json();

  const user = await getUser();

  const profileStr = JSON.stringify({
    name: `${user.firstName} ${user.lastName}`,
    summary: user.summary,
    experience: user.experience,
    skills: user.skills.map((s) => s.name),
    education: user.education,
  });

  try {
    const answer = await generateWithAI(
      PROMPTS.generateApplicationAnswer(question, profileStr, jobDescription || "General application")
    );
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: "Failed to generate answer." }, { status: 500 });
  }
}
