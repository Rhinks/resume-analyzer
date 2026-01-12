import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Store in .env file
});

const responseSchema = z.object({
    score: z.number().min(0).max(100),
    issues: z.array(z.string()),
    recommendations: z.array(z.string()),
    keywordDensity: z.record(z.string(), z.number()),
});


export const atsChecker = createTool({
    id: "atsChecker",
    description: "Checks the resume for Applicant Tracking System (ATS) compatibility against the job description.",
    inputSchema: z.object({
        resumeText: z.string().min(1, "Resume text cannot be empty"),
        jobDescription: z.string().min(1, "Job description cannot be empty"),
    }),
    outputSchema: z.object({
        score: z.number().min(0).max(100),
        issues: z.array(z.string()),
        recommendations: z.array(z.string()),
        keywordDensity: z.record(z.string(), z.number()),
    }),

    execute: async ({ context}) => {
        // Placeholder logic for skills analysis

        const prompt = `Analyze this resume for ATS compatibility against the job description.

                RESUME TEXT:
                ${context.resumeText}

                JOB DESCRIPTION:
                ${context.jobDescription}

                Return ATS analysis as JSON.`;

         const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini", 
            messages: [
                {
                role: "system",
                content: `You are an expert ATS (Applicant Tracking System) analyst specializing in resume optimization.

                Your job is to evaluate resumes for ATS compatibility and identify issues that prevent them from passing automated screening systems.

                Always respond with valid JSON matching this exact structure:
                {
                "score": number (0-100, where 100 is perfect ATS compatibility),
                "issues": string array (specific ATS compatibility problems),
                "recommendations": string array (actionable steps to improve ATS score),
                "keywordDensity": object with keyword strings as keys and occurrence counts as values
                }

                Focus on:
                - Formatting issues (tables, graphics, unusual fonts)
                - Missing standard sections (summary, experience, education, skills)
                - Keyword optimization from job description
                - File format compatibility
                - Section header clarity
                - Measurable achievements vs vague descriptions`},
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