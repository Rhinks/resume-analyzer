import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Store in .env file
});

const responseSchema = z.object({
    score: z.number().min(0).max(100),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    suggestions: z.array(z.string()),
});


export const formatReviewer = createTool({
    id: "formatReviewer",
    description: "Checks the resume for formatting quality and clarity against the job description.",
    inputSchema: z.object({
        resumeText: z.string().min(1, "Resume text cannot be empty"),
        jobDescription: z.string().min(1, "Job description cannot be empty"),
    }),
    outputSchema: z.object({
        score: z.number().min(0).max(100),
        strengths: z.array(z.string()),
        weaknesses: z.array(z.string()),
        suggestions: z.array(z.string()),
    }),

    execute: async ({ context}) => {
        // Placeholder logic for skills analysis

        const prompt = `Evaluate the formatting quality of this resume against the job description.
            RESUME:
            ${context.resumeText}

            JOB DESCRIPTION:
            ${context.jobDescription}

            Evaluate the resume formatting based on structure, readability, consistency, and professional appearance.
            
            Return ONLY a JSON. `;

         const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini", 
            messages: [
                {
                role: "system",
                content: `You are an expert resume formatting and design consultant with 15+ years of experience in professional document design and career coaching.

                Your job is to evaluate the visual presentation, structure, and readability of resumes.

                Always respond with valid JSON matching this exact structure:
                {
                "score": number (0-100, where 100 is perfectly formatted),
                "strengths": string array (specific formatting strengths),
                "weaknesses": string array (specific formatting issues),
                "suggestions": string array (actionable improvements with examples)
                }

                EVALUATION CRITERIA:

                1. STRUCTURE & ORGANIZATION (30%)
                - Clear section headers (Summary, Experience, Education, Skills)
                - Logical flow and information hierarchy
                - Consistent spacing and margins
                - Proper use of white space

                2. READABILITY (25%)
                - Font choice and size (10-12pt standard fonts)
                - Line spacing and margins
                - Bullet point usage and consistency
                - Section separation and visual hierarchy

                3. CONSISTENCY (25%)
                - Date formatting (MM/YYYY vs Month YYYY)
                - Bullet point styles
                - Font sizes and styles
                - Spacing and alignment

                4. PROFESSIONAL APPEARANCE (25%)
                - Appropriate length (1-2 pages)
                - Clean layout without clutter
                - Proper use of white space
                - Professional font choices
                - Contact information placement

                SCORING GUIDE:
                - 90-100: Exceptional formatting, publication-ready
                - 75-89: Professional with minor improvements needed
                - 60-74: Acceptable but needs formatting polish
                - 40-59: Multiple formatting issues affecting readability
                - 0-39: Major formatting problems, unprofessional appearance

                Be specific in strengths/weaknesses/suggestions. For example:
                - ❌ Weak: "Poor formatting"
                - ✅ Good: "Inconsistent date formatting: 'Jan 2020' vs '01/2021' - use one format throughout"`},
                                {
                                role: "user",
                content: prompt
                }
            ],
            temperature: 0.3,
            response_format: { type: "json_object" },
                    });
        
            try{const responseText = completion.choices[0].message.content;
                if (!responseText) {
                    throw new Error("No response content from OpenAI");
                    }
                const response = JSON.parse(responseText);
                return responseSchema.parse(response)

        
        }
        catch (error) {
            console.error("Error parsing OpenAI response:", error);
            throw new Error("Failed to parse OpenAI response as JSON: " + error);
        }
        
    }
})