'use server';
/**
 * @fileOverview An AI-powered CV builder flow.
 *
 * - buildCv - A function that handles the CV building process.
 * - BuildCvInput - The input type for the buildCv function.
 * - BuildCvOutput - The return type for the buildCv function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BuildCvInputSchema = z.object({
  personalDetails: z.object({
    name: z.string().describe('The full name of the user.'),
    email: z.string().email().describe('The email address of the user.'),
    location: z.string().describe('The city and state/region of the user.'),
    phone: z.string().optional().describe('The phone number of the user.'),
  }).describe('Personal details of the user.'),
  education: z.array(z.object({
    institution: z.string().describe('The name of the educational institution.'),
    degree: z.string().describe('The degree obtained.'),
    major: z.string().describe('The major or field of study.'),
    graduationDate: z.string().describe('The graduation date or expected graduation date.'),
  })).describe('A list of the user educational experiences.'),
  skills: z.array(z.string()).describe('A list of the user skills.'),
  projects: z.array(z.object({
    name: z.string().describe('The name of the project.'),
    description: z.string().describe('A brief description of the project.'),
    technologies: z.array(z.string()).describe('A list of technologies used in the project.'),
  })).describe('A list of the user projects.'),
  experience: z.array(z.object({
    title: z.string().describe('The job title.'),
    company: z.string().describe('The name of the company.'),
    startDate: z.string().describe('The start date of the job.'),
    endDate: z.string().optional().describe('The end date of the job, or leave empty if current job.'),
    description: z.string().describe('A description of the job responsibilities and achievements.'),
  })).describe('A list of the user work experiences.'),
  achievements: z.array(z.string()).describe('A list of the user achievements.'),
});
export type BuildCvInput = z.infer<typeof BuildCvInputSchema>;

const BuildCvOutputSchema = z.object({
  cvJson: z.string().describe('A JSON string containing the CV data in a structured format.'),
});
export type BuildCvOutput = z.infer<typeof BuildCvOutputSchema>;

export async function buildCv(input: BuildCvInput): Promise<BuildCvOutput> {
  return buildCvFlow(input);
}

const prompt = ai.definePrompt({
  name: 'buildCvPrompt',
  input: {schema: BuildCvInputSchema},
  output: {schema: BuildCvOutputSchema},
  prompt: `You are an expert CV writer. You will take the user\'s input and create a professional CV in JSON format.\n
  The CV should be in reverse-chronological order, use strong verbs, and include quantified achievements where possible.
  It should be ATS-friendly (no tables).\n  The CV should contain the following sections: summary, skills, education, experience (with bullet points), projects (impact + tech), certifications.\n
  Here is the user\'s information:\n  {{json input}}\n
  Return a JSON object with a single field called \"cvJson\" that contains the entire CV data.\n  `,
});

const buildCvFlow = ai.defineFlow(
  {
    name: 'buildCvFlow',
    inputSchema: BuildCvInputSchema,
    outputSchema: BuildCvOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);


