import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUser } from "@/lib/user";

export async function GET() {
  const user = await getUser();
  return NextResponse.json(user);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const {
    firstName, lastName, email, phone, location,
    linkedIn, github, portfolio, summary,
    education, experience, skills, projects,
  } = body;

  const user = await getUser();

  // Update user personal info
  await prisma.user.update({
    where: { id: user.id },
    data: {
      firstName: firstName ?? user.firstName,
      lastName: lastName ?? user.lastName,
      email: email ?? user.email,
      phone: phone ?? user.phone,
      location: location ?? user.location,
      linkedIn: linkedIn ?? user.linkedIn,
      github: github ?? user.github,
      portfolio: portfolio ?? user.portfolio,
      summary: summary ?? user.summary,
    },
  });

  // Replace education
  if (education !== undefined) {
    await prisma.education.deleteMany({ where: { userId: user.id } });
    if (education.length > 0) {
      await prisma.education.createMany({
        data: education.map((edu: Record<string, string>) => ({
          userId: user.id,
          institution: edu.institution || "",
          degree: edu.degree || "",
          field: edu.field || "",
          gpa: edu.gpa || "",
          startDate: edu.startDate || "",
          endDate: edu.endDate || "",
          description: edu.description || "",
        })),
      });
    }
  }

  // Replace experience
  if (experience !== undefined) {
    await prisma.experience.deleteMany({ where: { userId: user.id } });
    if (experience.length > 0) {
      await prisma.experience.createMany({
        data: experience.map((exp: Record<string, unknown>) => ({
          userId: user.id,
          company: (exp.company as string) || "",
          title: (exp.title as string) || "",
          location: (exp.location as string) || "",
          startDate: (exp.startDate as string) || "",
          endDate: (exp.endDate as string) || "",
          current: (exp.current as boolean) || false,
          bulletPoints: typeof exp.bulletPoints === "string"
            ? exp.bulletPoints
            : JSON.stringify(exp.bulletPoints || []),
        })),
      });
    }
  }

  // Replace skills
  if (skills !== undefined) {
    await prisma.skill.deleteMany({ where: { userId: user.id } });
    if (skills.length > 0) {
      await prisma.skill.createMany({
        data: skills.map((skill: Record<string, unknown>) => ({
          userId: user.id,
          name: (skill.name as string) || "",
          category: (skill.category as string) || "technical",
          proficiency: (skill.proficiency as number) || 3,
        })),
      });
    }
  }

  // Replace projects
  if (projects !== undefined) {
    await prisma.project.deleteMany({ where: { userId: user.id } });
    if (projects.length > 0) {
      await prisma.project.createMany({
        data: projects.map((proj: Record<string, string>) => ({
          userId: user.id,
          name: proj.name || "",
          description: proj.description || "",
          technologies: proj.technologies || "",
          link: proj.link || "",
          github: proj.github || "",
        })),
      });
    }
  }

  // Fetch updated user
  const updatedUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      education: { orderBy: { startDate: "desc" } },
      experience: { orderBy: { startDate: "desc" } },
      skills: true,
      projects: true,
    },
  });

  return NextResponse.json(updatedUser);
}
