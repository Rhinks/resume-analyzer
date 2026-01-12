import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Store in .env file
});

const responseSchema = z.object({
    skillsMatchScore: z.number().min(0).max(100),
    matchingSkills: z.array(z.string()),
    missingSkills: z.array(z.string()),
    analysis: z.string(),
});


export const skillsAnalyzer = createTool({
    id: "skillsAnalyzer",
    description: "Analyzes the resume to evaluate how well the candidate's skills match the job description.",
    inputSchema: z.object({
        resumeText: z.string().min(1, "Resume text cannot be empty"),
        jobDescription: z.string().min(1, "Job description cannot be empty"),
    }),
    outputSchema: z.object({
        skillsMatchScore: z.number().min(0).max(100),
        matchingSkills: z.array(z.string()),
        missingSkills: z.array(z.string()),
        analysis: z.string(),
    }),

    execute: async ({ context}) => {
        // Placeholder logic for skills analysis

        const prompt = `Analyze how well this candidate's skills match the job requirements.

            RESUME:
            ${context.resumeText}

            JOB DESCRIPTION:
            ${context.jobDescription}

            Evaluate:
            1. Overall skills match score (0-100)
            2. Which required skills the candidate has
            3. Which required skills are missing
            4. Detailed analysis of the match
            
            Return ONLY a JSON object with this exact structure:
            {
            "skillsMatchScore": <number 0-100>,
            "matchingSkills": ["skill1", "skill2", ...],
            "missingSkills": ["skill1", "skill2", ...],
            "analysis": "<detailed analysis string>"
            
            }
            Be precise and objective in your analysis.`;

         const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini", 
            messages: [
                {
                role: "system",
                content: `You are an expert resume analyst. Always respond with valid JSON matching this structure:
                {
                "skillsMatchScore": number (0-100),
                "matchingSkills": string array,
                "missingSkills": string array,
                "analysis": detailed string
                }`},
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

        //     const skillsMatchScore = response.skillsMatchScore;
        //     const matchingSkills = response.matchingSkills;
        //     const missingSkills = response.missingSkills;
        //     const analysis = response.analysis;
                
        //     return {
        //     skillsMatchScore,
        //     matchingSkills,
        //     missingSkills,
        //     analysis,
        // };
        }
        catch (error) {
            console.error("Error parsing OpenAI response:", error);
            throw new Error("Failed to parse OpenAI response as JSON: " + error);
        }
        
    }
})