'use client'

import React, { useState } from 'react'
import { RiArrowUpLine, RiArrowDownLine, RiLoader4Line, RiBarChartLine, RiCheckLine, RiAlertLine, RiTeamLine } from 'react-icons/ri'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { callAIAgent } from '@/lib/aiAgent'

interface MatchingSectionProps {
  sampleMode: boolean
  candidatesForMatching: any[]
  matchedCandidates: any[]
  setMatchedCandidates: (c: any[]) => void
  setActiveAgentId: (id: string | null) => void
}

const sampleMatched = [
  { name: 'Alice Chen', overall_score: 94, technical_skills_score: 96, experience_score: 92, education_score: 90, culture_score: 95, growth_score: 93, ranking: 1, strengths: ['Exceptional React expertise', 'Strong system design', 'Leadership experience'], concerns: ['May require competitive offer'], detailed_reasoning: 'Alice demonstrates outstanding technical proficiency across all required skills.' },
  { name: 'Bob Martinez', overall_score: 89, technical_skills_score: 91, experience_score: 90, education_score: 88, culture_score: 86, growth_score: 90, ranking: 2, strengths: ['Deep ML knowledge', 'Scalable systems experience', 'Strong open-source contributions'], concerns: ['Location preference may differ'], detailed_reasoning: 'Bob has strong engineering background with excellent distributed systems skills.' },
  { name: 'Carol Davis', overall_score: 85, technical_skills_score: 88, experience_score: 84, education_score: 86, culture_score: 83, growth_score: 84, ranking: 3, strengths: ['Proven tech lead', 'Strong Go/TS skills', 'Startup experience'], concerns: ['Slightly less experience in required stack'], detailed_reasoning: 'Carol shows strong leadership with solid technical foundation.' },
]

function ScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 h-1.5 bg-[hsl(160,25%,90%)] rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-[10px] font-medium text-[hsl(160,35%,8%)] w-6 text-right">{score}</span>
    </div>
  )
}

export default function MatchingSection({ sampleMode, candidatesForMatching, matchedCandidates, setMatchedCandidates, setActiveAgentId }: MatchingSectionProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [matchSummary, setMatchSummary] = useState('')
  const [topRec, setTopRec] = useState('')
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)
  const [sortField, setSortField] = useState<string>('overall_score')
  const [sortAsc, setSortAsc] = useState(false)
  const [jobReqs, setJobReqs] = useState('')

  const candidates = sampleMode && matchedCandidates.length === 0 ? sampleMatched : matchedCandidates

  const sorted = [...candidates].sort((a, b) => {
    const av = a?.[sortField] ?? 0
    const bv = b?.[sortField] ?? 0
    return sortAsc ? av - bv : bv - av
  })

  const toggleSort = (field: string) => {
    if (sortField === field) setSortAsc(!sortAsc)
    else { setSortField(field); setSortAsc(false) }
  }

  const handleMatch = async () => {
    setLoading(true)
    setError('')
    setActiveAgentId('69a2cc40978d93f884782dbb')
    try {
      const payload = { candidates: candidatesForMatching, job_requirements: jobReqs }
      const result = await callAIAgent(JSON.stringify(payload), '69a2cc40978d93f884782dbb')
      if (result.success) {
        const data = result?.response?.result
        setMatchedCandidates(Array.isArray(data?.ranked_candidates) ? data.ranked_candidates : [])
        setMatchSummary(data?.matching_summary ?? '')
        setTopRec(data?.top_recommendation ?? '')
      } else {
        setError(result?.error ?? 'Matching failed')
      }
    } catch { setError('Network error') }
    finally { setLoading(false); setActiveAgentId(null) }
  }

  const SortIcon = sortAsc ? RiArrowUpLine : RiArrowDownLine
  const scoreColumns = [
    { key: 'overall_score', label: 'Overall' },
    { key: 'technical_skills_score', label: 'Technical' },
    { key: 'experience_score', label: 'Experience' },
    { key: 'education_score', label: 'Education' },
    { key: 'culture_score', label: 'Culture' },
    { key: 'growth_score', label: 'Growth' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Candidate Pipeline</h2>
          <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Match and rank candidates against job requirements</p>
        </div>
        {candidatesForMatching.length > 0 && (
          <button onClick={handleMatch} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
            {loading ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Matching...</> : <><RiBarChartLine className="w-4 h-4" /> Run Matching</>}
          </button>
        )}
      </div>

      {candidatesForMatching.length > 0 && (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
          <Label className="text-xs font-medium">Job Requirements for Matching</Label>
          <Textarea placeholder="Enter job requirements to match against..." value={jobReqs} onChange={e => setJobReqs(e.target.value)} rows={2} className="mt-1" />
          <p className="text-[10px] text-[hsl(160,25%,40%)] mt-1">{candidatesForMatching.length} candidates from sourcing ready to match</p>
        </div>
      )}

      {error && <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-[0.875rem] px-3 py-2">{error}</p>}
      {matchSummary && <div className="backdrop-blur-[16px] bg-[hsl(160,30%,93%)]/50 border border-[hsl(160,28%,88%)] rounded-[0.875rem] p-3"><p className="text-xs text-[hsl(160,35%,8%)]">{matchSummary}</p></div>}
      {topRec && <div className="backdrop-blur-[16px] bg-[hsl(45,95%,95%)] border border-[hsl(45,95%,80%)] rounded-[0.875rem] p-3"><p className="text-xs text-[hsl(160,35%,8%)] font-medium">Top Recommendation: {topRec}</p></div>}

      {candidates.length === 0 && !loading ? (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-10 text-center">
          <RiTeamLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
          <p className="text-sm text-[hsl(160,25%,40%)]">No matched candidates yet</p>
          <p className="text-xs text-[hsl(160,25%,40%)] mt-1 opacity-70">Source candidates first, then run matching</p>
        </div>
      ) : (
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[hsl(160,28%,88%)] bg-[hsl(160,30%,93%)]/50">
                  <th className="px-3 py-2.5 text-left font-semibold text-[hsl(160,35%,8%)]">#</th>
                  <th className="px-3 py-2.5 text-left font-semibold text-[hsl(160,35%,8%)]">Candidate</th>
                  {scoreColumns.map(col => (
                    <th key={col.key} className="px-2 py-2.5 text-left font-semibold text-[hsl(160,35%,8%)] cursor-pointer hover:text-[hsl(160,85%,35%)]" onClick={() => toggleSort(col.key)}>
                      <span className="flex items-center gap-1">{col.label} {sortField === col.key && <SortIcon className="w-3 h-3" />}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((c, i) => (
                  <React.Fragment key={i}>
                    <tr className="border-b border-[hsl(160,28%,88%)] hover:bg-[hsl(160,30%,93%)]/30 cursor-pointer transition-colors" onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}>
                      <td className="px-3 py-2.5 font-semibold text-[hsl(160,85%,35%)]">{c?.ranking ?? i + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-[hsl(160,35%,8%)]">{c?.name ?? 'Unknown'}</td>
                      {scoreColumns.map(col => (
                        <td key={col.key} className="px-2 py-2.5">
                          <ScoreBar score={c?.[col.key] ?? 0} color={col.key === 'overall_score' ? 'bg-[hsl(160,85%,35%)]' : 'bg-[hsl(200,70%,50%)]'} />
                        </td>
                      ))}
                    </tr>
                    {expandedIdx === i && (
                      <tr className="bg-[hsl(160,30%,93%)]/20">
                        <td colSpan={8} className="px-4 py-3">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-[10px] font-semibold text-[hsl(160,85%,35%)] uppercase mb-1">Strengths</p>
                              {Array.isArray(c?.strengths) && c.strengths.map((s: string, si: number) => (
                                <div key={si} className="flex items-center gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-0.5"><RiCheckLine className="w-3 h-3 text-green-600 flex-shrink-0" />{s}</div>
                              ))}
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold text-orange-600 uppercase mb-1">Concerns</p>
                              {Array.isArray(c?.concerns) && c.concerns.map((s: string, si: number) => (
                                <div key={si} className="flex items-center gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-0.5"><RiAlertLine className="w-3 h-3 text-orange-500 flex-shrink-0" />{s}</div>
                              ))}
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold text-[hsl(160,25%,40%)] uppercase mb-1">Detailed Reasoning</p>
                              <p className="text-[11px] text-[hsl(160,25%,40%)] leading-relaxed">{c?.detailed_reasoning ?? ''}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
