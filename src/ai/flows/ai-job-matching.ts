'use server';

/**
 * @fileOverview A job matching AI agent.
 *
 * - calculateMatchScore - A function that handles the job matching process.
 * - CalculateMatchScoreInput - The input type for the calculateMatchScore function.
 * - CalculateMatchScoreOutput - The return type for the calculateMatchScore function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {cosineSimilarity} from '@/services/similarity';

const CalculateMatchScoreInputSchema = z.object({
  cvText: z.string().describe('The text content of the CV.'),
  jobDescription: z.string().describe('The job description text.'),
  requiredKeywords: z.array(z.string()).optional().describe('List of keywords that must be present in the CV.'),
});
export type CalculateMatchScoreInput = z.infer<typeof CalculateMatchScoreInputSchema>;

const CalculateMatchScoreOutputSchema = z.object({
  score: z.number().describe('The match score between 0 and 100.'),
  keywordsMatched: z.array(z.string()).describe('The keywords from the job description that were found in the CV.'),
  explanation: z.string().describe('A brief explanation of why the score was given.'),
});
export type CalculateMatchScoreOutput = z.infer<typeof CalculateMatchScoreOutputSchema>;

export async function calculateMatchScore(input: CalculateMatchScoreInput): Promise<CalculateMatchScoreOutput> {
  return calculateMatchScoreFlow(input);
}

const calculateMatchScorePrompt = ai.definePrompt({
  name: 'calculateMatchScorePrompt',
  input: {schema: z.object({
    cvText: z.string(),
    jobDescription: z.string(),
    requiredKeywords: z.array(z.string()).optional(),
    similarityScore: z.number(),
  })},
  output: {schema: z.object({
    explanation: z.string().describe('A brief, user-facing explanation for why the job is a good match, citing specific skills or experiences from the CV that align with the job description. Start with a summary sentence based on the score. For example: "This looks like a strong match for you." or "This could be a potential fit."'),
    keywordsMatched: z.array(z.string()).describe('The keywords from the job description that were found in the CV.'),
  })},
  prompt: `You are an AI HR assistant. Your task is to explain why a job is a good match for a candidate based on their CV and a similarity score.

The similarity score (0-100) is: {{similarityScore}}

CV Text:
"{{cvText}}"

Job Description:
"{{jobDescription}}"

Based on the CV and job description, provide a concise, positive, and encouraging explanation for the match.
- Analyze the CV and job description to find specific points of alignment.
- Mention 1-2 key skills or experiences from the CV that are relevant to the job.
- Identify which of the following keywords are present in the CV: {{#if requiredKeywords}}{{requiredKeywords}}{{~else}}No required keywords.{{~/if}}
- Keep the entire explanation to 2-3 sentences.
- Return a JSON object with the 'explanation' and 'keywordsMatched'.
`,
});

const calculateMatchScoreFlow = ai.defineFlow(
  {
    name: 'calculateMatchScoreFlow',
    inputSchema: CalculateMatchScoreInputSchema,
    outputSchema: CalculateMatchScoreOutputSchema,
  },
  async input => {
    // Compute embeddings via all-MiniLM-L6-v2 (free).
    // Cosine similarity → scale to 0–100.

    const cvText = input.cvText.toLowerCase().replace(/[^a-z0-9\s]/gi, '');
    const jobDescription = input.jobDescription.toLowerCase().replace(/[^a-z0-9\s]/gi, '');

    const similarity = await cosineSimilarity(cvText, jobDescription);
    const score = Math.round(similarity * 100);

    const {output} = await calculateMatchScorePrompt({
      ...input,
      similarityScore: score,
    });
    
    if (!output) {
      // Fallback if the AI prompt fails
      let keywordsMatched: string[] = [];
      if (input.requiredKeywords) {
          keywordsMatched = input.requiredKeywords.filter(keyword => cvText.includes(keyword.toLowerCase()));
      }
      return {
          score,
          keywordsMatched,
          explanation: `This job has a ${score}% match based on your profile.`,
      };
    }

    return {
      score,
      keywordsMatched: output.keywordsMatched,
      explanation: output.explanation,
    };
  }
);
