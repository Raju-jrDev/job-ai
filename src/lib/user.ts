import { prisma } from './db';

const DEFAULT_USER_ID = 'default-user';

/**
 * Get or create the single default user.
 * No auth needed — this is a personal-use app.
 */
export async function getUser() {
  let user = await prisma.user.findUnique({
    where: { clerkId: DEFAULT_USER_ID },
    include: {
      education: { orderBy: { startDate: 'desc' } },
      experience: { orderBy: { startDate: 'desc' } },
      skills: true,
      projects: true,
    },
  });
  if (!user) {
    user = await prisma.user.create({
      data: { clerkId: DEFAULT_USER_ID },
      include: {
        education: { orderBy: { startDate: 'desc' } },
        experience: { orderBy: { startDate: 'desc' } },
        skills: true,
        projects: true,
      },
    });
  }
  return user;
}

/**
 * Get the default user without relations (lightweight).
 */
export async function getUserLite() {
  let user = await prisma.user.findUnique({
    where: { clerkId: DEFAULT_USER_ID },
  });
  if (!user) {
    user = await prisma.user.create({
      data: { clerkId: DEFAULT_USER_ID },
    });
  }
  return user;
}
