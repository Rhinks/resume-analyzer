// index.ts
import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { mastra } from "./src/mastra";
import { ReviewRequestSchema, ReviewResponseSchema } from "./src/schema";
import { extractText } from 'unpdf';

const app = new Elysia()
  // Add CORS support
  .use(cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }))
  
  // Health check endpoint
  .get("/health", () => {
    return {
      status: "ok",
      service: "mastra-code-review",
    };
  })
  
  // Resume analysis endpoint
  .post("/resume", async ({ body }) => {
    const startTotal = performance.now();
    
    try {
      // Validate that we have a file
      if (!body.resumeFile) {
        return {
          error: "No file provided",
          status: 400
        };
      }

      // Track PDF parsing
      const startPdfParsing = performance.now();
      
      // Convert File to ArrayBuffer for unpdf
      const arrayBuffer = await body.resumeFile.arrayBuffer();
      
      // Extract text from PDF
      const { text, totalPages } = await extractText(arrayBuffer, { mergePages: true });
      const resumeText = text;
      
      const pdfParsingTime = (performance.now() - startPdfParsing) / 1000;

      // Validate we got text from PDF
      if (!resumeText || resumeText.trim().length === 0) {
        return {
          error: "Could not extract text from PDF. The file may be corrupted or contain only images.",
          status: 400
        };
      }

      // Get the AI agent
      const agent = mastra.getAgent('ResumeAnalyzerAgent');
      
      // Track LLM call
      const startLlm = performance.now();
      
      // Generate analysis
      const response = await agent.generate(
        `Analyze this resume against the job description:
        
        RESUME:
        ${resumeText}
        
        JOB DESCRIPTION:
        ${body.jobDescription}`,
        {
          structuredOutput: {
            schema: ReviewResponseSchema,
          },
        }
      );
      
      const llmTime = (performance.now() - startLlm) / 1000;

      // response.object is now a typed object matching AnalysisSchema
      // You no longer need Regex or JSON.parse()
      if (!response.object) {
        throw new Error('Failed to generate structured analysis');
      }

      const totalTime = (performance.now() - startTotal) / 1000;

      return {
        success: true,
        data: {
          ...response.object,
          timing: {
            pdfParsing: pdfParsingTime,
            llmCall: llmTime,
            total: totalTime
          }
        }
      };
    } catch (error) {
      console.error('Error processing resume:', error);
      
      // Handle specific error types
      if (error instanceof Error) {
        if (error.message.includes('Invalid PDF')) {
          return {
            error: 'Invalid PDF file format',
            status: 400
          };
        }
      }
      
      return {
        error: 'Failed to process resume',
        details: error instanceof Error ? error.message : 'Unknown error',
        status: 500
      };
    }
  }, {
    body: ReviewRequestSchema,
  })
  
  .listen(8000);

console.log(
  `🚀 Server running at http://localhost:${app.server?.port}`
);