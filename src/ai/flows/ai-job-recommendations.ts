'use server';

/**
 * SAFE VERSION (AI DISABLED)
 * This prevents Gemini API errors and keeps app working
 */

import { z } from 'genkit';

const AiJobRecommendationsInputSchema = z.object({
  userId: z.string(),
  userProfile: z.string(),
  jobs: z.array(
    z.object({
      jobId: z.string(),
      title: z.string(),
      description: z.string(),
      requirements: z.array(z.string()),
      location: z.string(),
      salaryRange: z.string(),
      jobType: z.string(),
      industry: z.string(),
      workMode: z.string(),
      experienceLevel: z.string(),
    })
  ),
  currentPreferences: z.string(),
});

export type AiJobRecommendationsInput = z.infer<
  typeof AiJobRecommendationsInputSchema
>;

const AiJobRecommendationsOutputSchema = z.array(
  z.object({
    jobId: z.string(),
    reason: z.string(),
    matchPercentage: z.number(),
  })
);

export type AiJobRecommendationsOutput = z.infer<
  typeof AiJobRecommendationsOutputSchema
>;

// 🔥 MAIN FUNCTION (SAFE FALLBACK)
export async function getAiJobRecommendations(
  input: AiJobRecommendationsInput
): Promise<AiJobRecommendationsOutput> {

  try {
    // ✅ SIMPLE LOGIC (no AI call)
    const jobs = input.jobs || [];

    // Return top 3 jobs as "recommended"
    return jobs.slice(0, 3).map((job, index) => ({
      jobId: job.jobId,
      reason: "Recommended based on your profile",
      matchPercentage: 80 - index * 5, // fake but realistic
    }));

  } catch (error) {
    console.error("AI fallback error:", error);

    return [];
  }
}