# Resume Analyzer

AI-powered resume analysis tool that compares resumes against job descriptions.

## Project Structure
- `frontend/` - Next.js frontend application
- `backend/` - Bun backend API with Mastra AI integration

## Setup

### Backend
```bash
cd backend
bun install
cp .env.example .env  # Add your API keys
bun run index.ts
```

### Frontend
```bash
cd frontend
bun install
bun run dev
```

## Features
- PDF resume parsing
- AI-powered analysis with detailed scoring
- Skills matching and ATS compatibility checks
- Performance timing breakdown

