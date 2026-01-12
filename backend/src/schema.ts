import { z } from 'zod';
import { fileType } from 'elysia';

// Request Schema with proper file validation
export const ReviewRequestSchema = z.object({
  resumeFile: z
    .instanceof(File)
    .refine(
      (file) => fileType(file, 'application/pdf'),
      "File must be a PDF (validated by file signature)"
    )
    .refine(
      (file) => file.size <= 10 * 1024 * 1024, // 10MB limit
      "File size must be less than 10MB"
    ),
  jobDescription: z.string().min(1, "Job description required"),
});

// Response Schema
export const ReviewResponseSchema = z.object({
  score: z.number().min(0).max(100),
  categoryScores: z.object({
    skillsMatch: z.number().min(0).max(100),
    experienceRelevance: z.number().min(0).max(100),
    atsCompatibility: z.number().min(0).max(100),
    formatting: z.number().min(0).max(100),
  }),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  criticalActions: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  sectionReviews: z.array(
    z.object({
      section: z.string(),
      score: z.number().min(0).max(100),
      feedback: z.string(),
      suggestions: z.array(z.string()),
    })
  ),
});