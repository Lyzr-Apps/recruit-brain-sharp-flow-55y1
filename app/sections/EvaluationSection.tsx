'use client'

import React, { useState } from 'react'
import { RiLoader4Line, RiFileListLine, RiQuestionLine, RiCheckDoubleLine } from 'react-icons/ri'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { callAIAgent } from '@/lib/aiAgent'

interface EvaluationSectionProps {
  sampleMode: boolean
  setActiveAgentId: (id: string | null) => void
}

const AGENT_ID = '69a2cc40978d93f884782dbd'

const sampleQuestions = [
  { id: 1, question: 'Describe a complex system you designed. What trade-offs did you make?', category: 'System Design', difficulty: 'Senior', expected_criteria: 'Scalability, reliability, clear trade-off analysis' },
  { id: 2, question: 'How would you optimize a slow database query affecting production?', category: 'Technical', difficulty: 'Mid-Senior', expected_criteria: 'Indexing, query analysis, monitoring approach' },
  { id: 3, question: 'Tell me about a time you had to influence without authority.', category: 'Leadership', difficulty: 'Senior', expected_criteria: 'Communication, stakeholder management, outcome' },
]

const sampleEvaluations = [
  { question_id: 1, score: 88, feedback: 'Excellent system design knowledge with clear articulation of trade-offs. Demonstrated scalability thinking.' },
  { question_id: 2, score: 82, feedback: 'Good technical approach. Could have elaborated more on monitoring and alerting strategies.' },
  { question_id: 3, score: 90, feedback: 'Strong leadership skills demonstrated. Clear examples of influencing cross-functional teams.' },
]

const recColors: Record<string, string> = {
  'Strongly Recommend': 'bg-green-100 text-green-800 border-green-200',
  'Recommend': 'bg-blue-100 text-blue-800 border-blue-200',
  'Consider': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Do Not Recommend': 'bg-red-100 text-red-800 border-red-200',
}

const diffColors: Record<string, string> = {
  'Entry': 'bg-green-100 text-green-700',
  'Mid': 'bg-blue-100 text-blue-700',
  'Mid-Senior': 'bg-purple-100 text-purple-700',
  'Senior': 'bg-orange-100 text-orange-700',
  'Lead': 'bg-red-100 text-red-700',
}

export default function EvaluationSection({ sampleMode, setActiveAgentId }: EvaluationSectionProps) {
  const [mode, setMode] = useState<'generate' | 'evaluate'>('generate')
  const [candidateName, setCandidateName] = useState('')
  const [jobDesc, setJobDesc] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState<any[]>([])
  const [evaluations, setEvaluations] = useState<any[]>([])
  const [overallScore, setOverallScore] = useState<number | null>(null)
  const [recommendation, setRecommendation] = useState('')
  const [summary, setSummary] = useState('')
  const [responses, setResponses] = useState<Record<number, string>>({})

  const displayQuestions = sampleMode && questions.length === 0 ? sampleQuestions : questions
  const displayEvals = sampleMode && evaluations.length === 0 ? sampleEvaluations : evaluations
  const displayScore = sampleMode && overallScore === null ? 87 : overallScore
  const displayRec = sampleMode && !recommendation ? 'Recommend' : recommendation
  const displaySummary = sampleMode && !summary ? 'Strong candidate with excellent technical depth and leadership capabilities. Recommended for next round.' : summary

  const handleGenerate = async () => {
    setLoading(true); setError('')
    setActiveAgentId(AGENT_ID)
    try {
      const result = await callAIAgent(JSON.stringify({ job_description: jobDesc, candidate_name: candidateName, mode: 'generate_questions' }), AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        setQuestions(Array.isArray(data?.questions) ? data.questions : [])
      } else setError(result?.error ?? 'Failed to generate questions')
    } catch { setError('Network error') }
    finally { setLoading(false); setActiveAgentId(null) }
  }

  const handleEvaluate = async () => {
    setLoading(true); setError('')
    setActiveAgentId(AGENT_ID)
    const respArr = Object.entries(responses).map(([qId, answer]) => ({ question_id: Number(qId), answer }))
    try {
      const result = await callAIAgent(JSON.stringify({ job_description: jobDesc, candidate_name: candidateName, mode: 'evaluate', responses: respArr }), AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        setEvaluations(Array.isArray(data?.evaluations) ? data.evaluations : [])
        setOverallScore(data?.overall_score ?? null)
        setRecommendation(data?.recommendation ?? '')
        setSummary(data?.summary ?? '')
        setMode('evaluate')
      } else setError(result?.error ?? 'Evaluation failed')
    } catch { setError('Network error') }
    finally { setLoading(false); setActiveAgentId(null) }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Screening Assessment</h2>
        <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Generate assessment questions and evaluate candidate responses</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-4">
          <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 space-y-3">
            <div>
              <Label className="text-xs font-medium">Candidate Name</Label>
              <Input placeholder="e.g. Alice Chen" value={candidateName} onChange={e => setCandidateName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs font-medium">Job Description</Label>
              <Textarea placeholder="Enter job description for assessment context..." value={jobDesc} onChange={e => setJobDesc(e.target.value)} rows={4} className="mt-1" />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
              {loading && mode === 'generate' ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Generating...</> : <><RiQuestionLine className="w-4 h-4" /> Generate Questions</>}
            </button>
          </div>

          {(displayScore !== null) && (
            <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 text-center">
              <div className="relative w-20 h-20 mx-auto mb-3">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,25%,90%)" strokeWidth="2.5" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,85%,35%)" strokeWidth="2.5" strokeDasharray={`${(displayScore ?? 0) * 0.975} 97.5`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-[hsl(160,85%,35%)]">{displayScore ?? 0}</span>
              </div>
              <p className="text-xs font-medium text-[hsl(160,35%,8%)]">Overall Score</p>
              {displayRec && (
                <Badge className={`mt-2 text-[10px] ${recColors[displayRec] ?? 'bg-gray-100 text-gray-700'}`}>{displayRec}</Badge>
              )}
              {displaySummary && <p className="text-[11px] text-[hsl(160,25%,40%)] mt-3 leading-relaxed">{displaySummary}</p>}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <Tabs defaultValue="questions" className="space-y-4">
            <TabsList className="bg-[hsl(160,30%,93%)]">
              <TabsTrigger value="questions" className="text-xs">Questions</TabsTrigger>
              <TabsTrigger value="evaluation" className="text-xs">Evaluation</TabsTrigger>
            </TabsList>

            <TabsContent value="questions">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-3 pr-2">
                  {displayQuestions.length === 0 ? (
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-8 text-center">
                      <RiFileListLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                      <p className="text-sm text-[hsl(160,25%,40%)]">No questions generated yet</p>
                    </div>
                  ) : displayQuestions.map((q, i) => (
                    <div key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[hsl(160,85%,35%)] text-white flex items-center justify-center text-[10px] font-semibold">{q?.id ?? i + 1}</span>
                          <Badge variant="secondary" className="text-[9px]">{q?.category ?? 'General'}</Badge>
                          <Badge className={`text-[9px] ${diffColors[q?.difficulty ?? ''] ?? 'bg-gray-100 text-gray-700'}`}>{q?.difficulty ?? 'N/A'}</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-[hsl(160,35%,8%)] font-medium mb-2">{q?.question ?? ''}</p>
                      <p className="text-[10px] text-[hsl(160,25%,40%)] mb-2">Expected: {q?.expected_criteria ?? ''}</p>
                      <Textarea placeholder="Enter candidate response..." value={responses[q?.id ?? i] ?? ''} onChange={e => setResponses(prev => ({ ...prev, [q?.id ?? i]: e.target.value }))} rows={2} className="text-xs" />
                    </div>
                  ))}
                  {displayQuestions.length > 0 && (
                    <button onClick={handleEvaluate} disabled={loading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
                      {loading && mode === 'evaluate' ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Evaluating...</> : <><RiCheckDoubleLine className="w-4 h-4" /> Evaluate Responses</>}
                    </button>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="evaluation">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-3 pr-2">
                  {displayEvals.length === 0 ? (
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-8 text-center">
                      <RiCheckDoubleLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                      <p className="text-sm text-[hsl(160,25%,40%)]">No evaluations yet. Generate questions and submit responses first.</p>
                    </div>
                  ) : displayEvals.map((ev, i) => {
                    const q = displayQuestions.find(qq => qq?.id === ev?.question_id)
                    return (
                      <div key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-medium text-[hsl(160,35%,8%)]">Q{ev?.question_id ?? i + 1}: {q?.question?.substring(0, 60) ?? 'Question'}...</p>
                          <div className="flex items-center gap-1.5">
                            <div className="w-10 h-10 relative">
                              <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                                <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,25%,90%)" strokeWidth="3" />
                                <circle cx="18" cy="18" r="15.5" fill="none" stroke={(ev?.score ?? 0) >= 80 ? 'hsl(160,85%,35%)' : (ev?.score ?? 0) >= 60 ? 'hsl(45,95%,50%)' : 'hsl(0,84%,60%)'} strokeWidth="3" strokeDasharray={`${(ev?.score ?? 0) * 0.975} 97.5`} strokeLinecap="round" />
                              </svg>
                              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">{ev?.score ?? 0}</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-[hsl(160,25%,40%)] leading-relaxed">{ev?.feedback ?? ''}</p>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
