import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

export async function generateWithAI(prompt: string): Promise<string> {
  try {
    const result = await geminiModel.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error('Failed to generate AI content. Please check your API key.');
  }
}

export const PROMPTS = {
  tailorResume: (profile: string, jobDescription: string) => `
You are an expert resume writer and career coach. Analyze the job description and tailor the candidate's resume to maximize their chances of getting an interview.

## Job Description:
${jobDescription}

## Candidate Profile:
${profile}

## Instructions:
1. Analyze the job description for key requirements, skills, and technologies.
2. Rewrite the candidate's experience bullet points to highlight relevant achievements that match the JD.
3. If the candidate has skills that match the JD but aren't prominently featured, emphasize them.
4. For technologies mentioned in the JD that the candidate has experience with, make sure they're visible.
5. Write a professional summary that positions the candidate for this specific role.
6. Keep the content truthful — don't fabricate experience, but reframe existing experience to be relevant.
7. Use strong action verbs and quantify achievements where possible.

Return the response in this exact JSON format:
{
  "summary": "tailored professional summary (2-3 sentences)",
  "matchScore": <number 0-100>,
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "tailoredExperience": [
    {
      "company": "company name",
      "title": "job title", 
      "bulletPoints": ["rewritten bullet 1", "rewritten bullet 2", "rewritten bullet 3"]
    }
  ],
  "highlightedSkills": ["skill1", "skill2", "skill3"]
}
`,

  generateCoverLetter: (profile: string, jobDescription: string, tone: string) => `
You are an expert cover letter writer. Write a compelling cover letter for the candidate applying to this job.

## Job Description:
${jobDescription}

## Candidate Profile:
${profile}

## Tone: ${tone} (options: professional, conversational, enthusiastic)

## Instructions:
1. Address the letter professionally (use "Dear Hiring Manager" if no specific name).
2. Opening paragraph: Express genuine interest in the role and company. Show you understand what they do.
3. Body paragraphs (2-3): Connect the candidate's specific experience and achievements to the job requirements. Use concrete examples.
4. Closing paragraph: Reiterate interest, mention what you'd bring to the team, and include a call to action.
5. Keep it to 3-4 paragraphs, concise but impactful.
6. Match the specified tone throughout.
7. Don't be generic — be specific to both the candidate and the role.

Return ONLY the cover letter text, properly formatted with paragraphs.
`,

  extractJobDetails: (jobDescription: string) => `
Analyze this job description and extract key information.

## Job Description:
${jobDescription}

Return the response in this exact JSON format:
{
  "company": "company name or 'Unknown'",
  "role": "job title",
  "requiredSkills": ["skill1", "skill2"],
  "preferredSkills": ["skill1", "skill2"],
  "experienceLevel": "entry/mid/senior/lead",
  "keyResponsibilities": ["resp1", "resp2"],
  "benefits": ["benefit1", "benefit2"]
}
`,

  generateApplicationAnswer: (question: string, profile: string, jobDescription: string) => `
You are helping a job applicant answer a common application question. Write a concise, genuine answer.

## Question: ${question}
## Job Description: ${jobDescription}
## Candidate Profile: ${profile}

Write a brief, authentic answer (2-4 sentences). Be specific to the role and candidate. Don't be generic.
`,
};
