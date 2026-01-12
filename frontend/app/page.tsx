'use client'

import { useState } from 'react'

// Type definitions for the API response
interface CategoryScores {
  skillsMatch: number
  experienceRelevance: number
  atsCompatibility: number
  formatting: number
}

interface SectionReview {
  section: string
  score: number
  feedback: string
  suggestions: string[]
}

interface TimingBreakdown {
  pdfParsing?: number
  llmCall?: number
  total?: number
}

interface AnalysisResult {
  score: number
  categoryScores: CategoryScores
  strengths: string[]
  weaknesses: string[]
  criticalActions: string[]
  missingKeywords: string[]
  sectionReviews: SectionReview[]
  timing?: TimingBreakdown
}

interface ApiResponse {
  success: boolean
  data: AnalysisResult
}

export default function ResumePage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [executionTime, setExecutionTime] = useState<number | null>(null)
  const [timingBreakdown, setTimingBreakdown] = useState<TimingBreakdown | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const startTime = performance.now()

    try {
      const formData = new FormData()
      if (pdfFile) {
        formData.append('resumeFile', pdfFile)
      }
      formData.append('jobDescription', jobDescription)

      const response = await fetch('http://localhost:8000/resume', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Analysis failed')
      }

      const data: ApiResponse = await response.json()
      const endTime = performance.now()
      const duration = ((endTime - startTime) / 1000).toFixed(2)
      
      setResult(data.data)  // Access the nested 'data' field
      setExecutionTime(parseFloat(duration))
      setTimingBreakdown(data.data.timing || null)
      console.log('Analysis result:', data)
      console.log(`Execution time: ${duration}s`)
      console.log('Timing breakdown:', data.data.timing)
      
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to analyze resume. Make sure your backend is running on port 8000.')
    } finally {
      setIsLoading(false)
    }
  }

  // Helper function to get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Resume Analyzer</h1>
      
      {/* Upload Form */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-900">
            Upload Resume (PDF)
          </label>
          <input 
            type="file"
            accept=".pdf"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setPdfFile(e.target.files[0])
              }
            }}
            required
            className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg p-2 bg-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-900">
            Job Description
          </label>
          <textarea
            name="jobDescription"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={10}
            placeholder="Paste the job description here..."
            required
            className="block w-full text-gray-900 border border-gray-300 rounded-lg p-3 bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isLoading ? 'Analyzing...' : 'Analyze Resume'}
        </button>
      </form>

      {/* Results Section */}
      {result && (
        <div className="mt-8 space-y-6">
          
          {/* Overall Score */}
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <h2 className="text-xl font-semibold mb-2 text-gray-900">Overall Score</h2>
            <div className={`text-6xl font-bold ${getScoreColor(result.score)}`}>
              {result.score}
            </div>
            <p className="text-gray-500">out of 100</p>
            {executionTime !== null && (
              <p className="text-sm text-gray-600 mt-2">
                Total execution time: {executionTime}s
              </p>
            )}
            {timingBreakdown && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs font-semibold text-gray-700 mb-2">Timing Breakdown:</p>
                <div className="space-y-1 text-xs text-gray-600">
                  {timingBreakdown.pdfParsing !== undefined && (
                    <p>📄 PDF Parsing: {timingBreakdown.pdfParsing.toFixed(2)}s</p>
                  )}
                  {timingBreakdown.llmCall !== undefined && (
                    <p>🤖 LLM Analysis: {timingBreakdown.llmCall.toFixed(2)}s</p>
                  )}
                  {timingBreakdown.total !== undefined && (
                    <p className="font-semibold">⏱️ Backend Total: {timingBreakdown.total.toFixed(2)}s</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Category Scores */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Category Scores</h2>
            <div className="space-y-4">
              {[
                { label: 'Skills Match', value: result.categoryScores.skillsMatch },
                { label: 'Experience Relevance', value: result.categoryScores.experienceRelevance },
                { label: 'ATS Compatibility', value: result.categoryScores.atsCompatibility },
                { label: 'Formatting', value: result.categoryScores.formatting },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium">{item.label}</span>
                    <span className={getScoreColor(item.value)}>{item.value}/100</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getScoreBgColor(item.value)}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4 text-green-600">✓ Strengths</h2>
              <ul className="space-y-2">
                {result.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-500 mr-2">•</span>
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4 text-red-600">✗ Weaknesses</h2>
              <ul className="space-y-2">
                {result.weaknesses.map((weakness, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-red-500 mr-2">•</span>
                    {weakness}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Critical Actions */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-orange-600">⚡ Critical Actions</h2>
            <ol className="space-y-2 list-decimal list-inside">
              {result.criticalActions.map((action, index) => (
                <li key={index} className="text-gray-700">{action}</li>
              ))}
            </ol>
          </div>

          {/* Missing Keywords */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">🔑 Missing Keywords</h2>
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.map((keyword, index) => (
                <span 
                  key={index}
                  className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          {/* Section Reviews */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">📋 Section Reviews</h2>
            <div className="space-y-6">
              {result.sectionReviews.map((section, index) => (
                <div key={index} className="border-b pb-4 last:border-b-0">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-lg">{section.section}</h3>
                    <span className={`font-bold ${getScoreColor(section.score)}`}>
                      {section.score}/100
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">{section.feedback}</p>
                  {section.suggestions.length > 0 && (
                    <div>
                      <p className="font-medium text-sm text-gray-500">Suggestions:</p>
                      <ul className="list-disc list-inside text-sm text-gray-600">
                        {section.suggestions.map((suggestion, sIndex) => (
                          <li key={sIndex}>{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}