'use client'

import React, { useState } from 'react'
import { RiCalendarLine, RiBarChartLine, RiLoader4Line, RiMailLine, RiTimeLine, RiVideoLine, RiCheckLine, RiAlertLine, RiDownloadLine, RiUserLine, RiStarLine } from 'react-icons/ri'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { callAIAgent } from '@/lib/aiAgent'

interface InterviewSectionProps {
  sampleMode: boolean
  setActiveAgentId: (id: string | null) => void
}

const SCHEDULE_AGENT = '69a2cc62bcf93f8a17ed64bc'
const ANALYSIS_AGENT = '69a2cc7be02cb30386203669'

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-xs">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-xs">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-xs">{line}</p>
      })}
    </div>
  )
}

const recColors: Record<string, string> = {
  'Strong Hire': 'bg-green-100 text-green-800',
  'Hire': 'bg-emerald-100 text-emerald-800',
  'Lean Hire': 'bg-blue-100 text-blue-800',
  'Lean No Hire': 'bg-yellow-100 text-yellow-800',
  'No Hire': 'bg-red-100 text-red-800',
}

export default function InterviewSection({ sampleMode, setActiveAgentId }: InterviewSectionProps) {
  const [schedForm, setSchedForm] = useState({ candidateName: '', candidateEmail: '', interviewerName: '', interviewerEmail: '', dateFrom: '', dateTo: '', duration: '60', title: '', notes: '' })
  const [schedLoading, setSchedLoading] = useState(false)
  const [schedError, setSchedError] = useState('')
  const [schedResult, setSchedResult] = useState<any>(null)

  const [analysisForm, setAnalysisForm] = useState({ candidateName: '', roleTitle: '', interviewDate: '', transcript: '' })
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [analysisFiles, setAnalysisFiles] = useState<any[]>([])

  const handleSchedule = async () => {
    if (!schedForm.candidateName || !schedForm.candidateEmail) { setSchedError('Candidate name and email are required'); return }
    setSchedLoading(true); setSchedError('')
    setActiveAgentId(SCHEDULE_AGENT)
    try {
      const msg = JSON.stringify({ candidate_name: schedForm.candidateName, candidate_email: schedForm.candidateEmail, interviewer_name: schedForm.interviewerName, interviewer_emails: [schedForm.interviewerEmail], preferred_date_range: `${schedForm.dateFrom} to ${schedForm.dateTo}`, duration_minutes: Number(schedForm.duration), meeting_title: schedForm.title, notes: schedForm.notes })
      const result = await callAIAgent(msg, SCHEDULE_AGENT)
      if (result.success) setSchedResult(result?.response?.result)
      else setSchedError(result?.error ?? 'Scheduling failed')
    } catch { setSchedError('Network error') }
    finally { setSchedLoading(false); setActiveAgentId(null) }
  }

  const handleAnalysis = async () => {
    if (!analysisForm.candidateName || !analysisForm.transcript) { setAnalysisError('Candidate name and transcript are required'); return }
    setAnalysisLoading(true); setAnalysisError('')
    setActiveAgentId(ANALYSIS_AGENT)
    try {
      const msg = JSON.stringify({ candidate_name: analysisForm.candidateName, role_title: analysisForm.roleTitle, interview_date: analysisForm.interviewDate, transcript: analysisForm.transcript })
      const result = await callAIAgent(msg, ANALYSIS_AGENT)
      if (result.success) {
        setAnalysisResult(result?.response?.result)
        const files = result?.module_outputs?.artifact_files
        setAnalysisFiles(Array.isArray(files) ? files : [])
      } else setAnalysisError(result?.error ?? 'Analysis failed')
    } catch { setAnalysisError('Network error') }
    finally { setAnalysisLoading(false); setActiveAgentId(null) }
  }

  const scoreCategories = [
    { key: 'technical_score', label: 'Technical', color: 'bg-blue-500' },
    { key: 'problem_solving_score', label: 'Problem Solving', color: 'bg-purple-500' },
    { key: 'communication_score', label: 'Communication', color: 'bg-teal-500' },
    { key: 'culture_fit_score', label: 'Culture Fit', color: 'bg-green-500' },
    { key: 'leadership_score', label: 'Leadership', color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Interviews</h2>
        <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Schedule interviews and analyze performance</p>
      </div>

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList className="bg-[hsl(160,30%,93%)]">
          <TabsTrigger value="schedule" className="text-xs gap-1.5"><RiCalendarLine className="w-3.5 h-3.5" /> Schedule</TabsTrigger>
          <TabsTrigger value="analysis" className="text-xs gap-1.5"><RiBarChartLine className="w-3.5 h-3.5" /> Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Schedule Interview</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Candidate Name *</Label><Input placeholder="Alice Chen" value={schedForm.candidateName} onChange={e => setSchedForm(p => ({ ...p, candidateName: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Candidate Email *</Label><Input type="email" placeholder="alice@example.com" value={schedForm.candidateEmail} onChange={e => setSchedForm(p => ({ ...p, candidateEmail: e.target.value }))} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Interviewer Name</Label><Input placeholder="John Smith" value={schedForm.interviewerName} onChange={e => setSchedForm(p => ({ ...p, interviewerName: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Interviewer Email</Label><Input type="email" placeholder="john@company.com" value={schedForm.interviewerEmail} onChange={e => setSchedForm(p => ({ ...p, interviewerEmail: e.target.value }))} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label className="text-xs">From Date</Label><Input type="date" value={schedForm.dateFrom} onChange={e => setSchedForm(p => ({ ...p, dateFrom: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">To Date</Label><Input type="date" value={schedForm.dateTo} onChange={e => setSchedForm(p => ({ ...p, dateTo: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Duration</Label>
                  <Select value={schedForm.duration} onValueChange={v => setSchedForm(p => ({ ...p, duration: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 min</SelectItem>
                      <SelectItem value="45">45 min</SelectItem>
                      <SelectItem value="60">60 min</SelectItem>
                      <SelectItem value="90">90 min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label className="text-xs">Meeting Title</Label><Input placeholder="Technical Interview - Sr. Engineer" value={schedForm.title} onChange={e => setSchedForm(p => ({ ...p, title: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-xs">Additional Notes</Label><Textarea placeholder="Any special instructions..." value={schedForm.notes} onChange={e => setSchedForm(p => ({ ...p, notes: e.target.value }))} rows={2} className="mt-1" /></div>
              {schedError && <p className="text-xs text-red-500">{schedError}</p>}
              <button onClick={handleSchedule} disabled={schedLoading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
                {schedLoading ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Scheduling...</> : <><RiCalendarLine className="w-4 h-4" /> Schedule Interview</>}
              </button>
            </div>

            <div className="space-y-4">
              {schedResult ? (
                <>
                  {schedResult?.scheduling_summary && <div className="backdrop-blur-[16px] bg-[hsl(160,30%,93%)]/50 border border-[hsl(160,28%,88%)] rounded-[0.875rem] p-3"><p className="text-xs text-[hsl(160,35%,8%)]">{schedResult.scheduling_summary}</p></div>}
                  {Array.isArray(schedResult?.scheduled_interviews) && schedResult.scheduled_interviews.map((intv: any, i: number) => (
                    <div key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold text-[hsl(160,35%,8%)]">{intv?.candidate_name ?? 'Interview'}</h4>
                        <Badge variant="secondary" className="text-[9px]">{intv?.status ?? 'Scheduled'}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-[hsl(160,25%,40%)]">
                        <span className="flex items-center gap-1"><RiCalendarLine className="w-3 h-3" />{intv?.interview_date ?? 'N/A'}</span>
                        <span className="flex items-center gap-1"><RiTimeLine className="w-3 h-3" />{intv?.interview_time ?? 'N/A'} ({intv?.duration_minutes ?? 60}m)</span>
                        <span className="flex items-center gap-1"><RiUserLine className="w-3 h-3" />{Array.isArray(intv?.interviewers) ? intv.interviewers.join(', ') : 'N/A'}</span>
                        {intv?.meeting_link && <a href={intv.meeting_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[hsl(160,85%,35%)] hover:underline"><RiVideoLine className="w-3 h-3" />Join Meeting</a>}
                      </div>
                    </div>
                  ))}
                  {Array.isArray(schedResult?.emails_sent) && schedResult.emails_sent.length > 0 && (
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <h4 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-2">Emails Sent</h4>
                      {schedResult.emails_sent.map((em: any, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-[11px] text-[hsl(160,25%,40%)] mb-1">
                          <RiMailLine className="w-3 h-3" /><span>{em?.recipient ?? 'N/A'}</span><Badge variant="secondary" className="text-[9px]">{em?.type ?? ''}</Badge><span className={em?.status === 'sent' ? 'text-green-600' : 'text-yellow-600'}>{em?.status ?? 'pending'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-8 text-center">
                  <RiCalendarLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                  <p className="text-sm text-[hsl(160,25%,40%)]">No interviews scheduled yet</p>
                  <p className="text-xs text-[hsl(160,25%,40%)] mt-1 opacity-70">Fill in the form to schedule an interview</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analysis">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Interview Analysis</h3>
              <div><Label className="text-xs">Candidate Name *</Label><Input placeholder="Alice Chen" value={analysisForm.candidateName} onChange={e => setAnalysisForm(p => ({ ...p, candidateName: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-xs">Role Title</Label><Input placeholder="Senior Software Engineer" value={analysisForm.roleTitle} onChange={e => setAnalysisForm(p => ({ ...p, roleTitle: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-xs">Interview Date</Label><Input type="date" value={analysisForm.interviewDate} onChange={e => setAnalysisForm(p => ({ ...p, interviewDate: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-xs">Interview Notes / Transcript *</Label><Textarea placeholder="Paste interview notes or transcript here..." value={analysisForm.transcript} onChange={e => setAnalysisForm(p => ({ ...p, transcript: e.target.value }))} rows={6} className="mt-1" /></div>
              {analysisError && <p className="text-xs text-red-500">{analysisError}</p>}
              <button onClick={handleAnalysis} disabled={analysisLoading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
                {analysisLoading ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Analyzing...</> : <><RiBarChartLine className="w-4 h-4" /> Analyze Interview</>}
              </button>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {analysisResult ? (
                <>
                  <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">{analysisResult?.candidate_name ?? 'Candidate'}</h3>
                        <p className="text-xs text-[hsl(160,25%,40%)]">{analysisResult?.role_title ?? ''} {analysisResult?.interview_date ? `- ${analysisResult.interview_date}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-center">
                          <div className="relative w-14 h-14">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                              <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,25%,90%)" strokeWidth="2.5" />
                              <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,85%,35%)" strokeWidth="2.5" strokeDasharray={`${(analysisResult?.overall_score ?? 0) * 0.975} 97.5`} strokeLinecap="round" />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[hsl(160,85%,35%)]">{analysisResult?.overall_score ?? 0}</span>
                          </div>
                          <p className="text-[9px] text-[hsl(160,25%,40%)] mt-0.5">Overall</p>
                        </div>
                        {analysisResult?.recommendation && <Badge className={`text-[10px] ${recColors[analysisResult.recommendation] ?? 'bg-gray-100 text-gray-700'}`}>{analysisResult.recommendation}</Badge>}
                      </div>
                    </div>
                    <div className="grid grid-cols-5 gap-3">
                      {scoreCategories.map(sc => (
                        <div key={sc.key} className="text-center">
                          <div className={`h-1.5 rounded-full bg-[hsl(160,25%,90%)] overflow-hidden mb-1`}>
                            <div className={`h-full rounded-full ${sc.color}`} style={{ width: `${analysisResult?.[sc.key] ?? 0}%` }} />
                          </div>
                          <p className="text-[9px] text-[hsl(160,25%,40%)]">{sc.label}</p>
                          <p className="text-xs font-semibold text-[hsl(160,35%,8%)]">{analysisResult?.[sc.key] ?? 0}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <h4 className="text-xs font-semibold text-green-700 mb-2">Strengths</h4>
                      {Array.isArray(analysisResult?.strengths) && analysisResult.strengths.map((s: string, i: number) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-1"><RiCheckLine className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />{s}</div>
                      ))}
                    </div>
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <h4 className="text-xs font-semibold text-orange-700 mb-2">Concerns</h4>
                      {Array.isArray(analysisResult?.concerns) && analysisResult.concerns.map((s: string, i: number) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-1"><RiAlertLine className="w-3 h-3 text-orange-500 flex-shrink-0 mt-0.5" />{s}</div>
                      ))}
                    </div>
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <h4 className="text-xs font-semibold text-blue-700 mb-2">Follow-up Points</h4>
                      {Array.isArray(analysisResult?.follow_up_points) && analysisResult.follow_up_points.map((s: string, i: number) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-1"><RiStarLine className="w-3 h-3 text-blue-500 flex-shrink-0 mt-0.5" />{s}</div>
                      ))}
                    </div>
                  </div>

                  {analysisResult?.executive_summary && (
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                      <h4 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-2">Executive Summary</h4>
                      <div className="text-[hsl(160,25%,40%)]">{renderMarkdown(analysisResult.executive_summary)}</div>
                    </div>
                  )}

                  {analysisFiles.length > 0 && (
                    <div className="flex gap-2">
                      {analysisFiles.map((f: any, i: number) => (
                        <a key={i} href={f?.file_url ?? '#'} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-2 bg-[hsl(160,30%,93%)] text-[hsl(160,35%,12%)] rounded-[0.875rem] text-xs font-medium hover:bg-[hsl(160,30%,89%)] transition-colors">
                          <RiDownloadLine className="w-3.5 h-3.5" />{f?.name ?? `Report ${i + 1}`}
                        </a>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-10 text-center">
                  <RiBarChartLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                  <p className="text-sm text-[hsl(160,25%,40%)]">No analysis results yet</p>
                  <p className="text-xs text-[hsl(160,25%,40%)] mt-1 opacity-70">Submit interview notes to generate a comprehensive analysis</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
