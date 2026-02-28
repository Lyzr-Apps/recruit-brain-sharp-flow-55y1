'use client'

import React, { useState } from 'react'
import { RiSearchLine, RiCloseLine, RiAddLine, RiMapPinLine, RiStarLine, RiExternalLinkLine, RiCheckboxLine, RiCheckboxBlankLine, RiArrowRightLine, RiLoader4Line } from 'react-icons/ri'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { callAIAgent } from '@/lib/aiAgent'

interface SourcingSectionProps {
  sampleMode: boolean
  sourcedCandidates: any[]
  setSourcedCandidates: (c: any[]) => void
  setActiveAgentId: (id: string | null) => void
  onNavigateToMatching: (candidates: any[]) => void
}

const sampleCandidates = [
  { name: 'Alice Chen', current_title: 'Senior Software Engineer', current_company: 'Google', years_of_experience: 8, key_skills: ['React', 'TypeScript', 'Node.js', 'AWS'], education: 'MS Computer Science, Stanford', location: 'San Francisco, CA', source_platform: 'LinkedIn', profile_url: '#', fit_score: 92, fit_summary: 'Excellent technical match with strong leadership potential.' },
  { name: 'Bob Martinez', current_title: 'Staff Engineer', current_company: 'Meta', years_of_experience: 10, key_skills: ['Python', 'ML', 'React', 'Kubernetes'], education: 'BS Computer Science, MIT', location: 'New York, NY', source_platform: 'GitHub', profile_url: '#', fit_score: 88, fit_summary: 'Strong distributed systems experience. Great cultural fit.' },
  { name: 'Carol Davis', current_title: 'Tech Lead', current_company: 'Stripe', years_of_experience: 7, key_skills: ['Go', 'TypeScript', 'PostgreSQL', 'gRPC'], education: 'BS Software Engineering, CMU', location: 'Remote', source_platform: 'LinkedIn', profile_url: '#', fit_score: 85, fit_summary: 'Proven technical leadership. Strong problem-solving skills.' },
]

export default function SourcingSection({ sampleMode, sourcedCandidates, setSourcedCandidates, setActiveAgentId, onNavigateToMatching }: SourcingSectionProps) {
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('')
  const [locationType, setLocationType] = useState('')
  const [location, setLocation] = useState('')
  const [salaryMin, setSalaryMin] = useState('')
  const [salaryMax, setSalaryMax] = useState('')
  const [department, setDepartment] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchSummary, setSearchSummary] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

  const candidates = sampleMode && sourcedCandidates.length === 0 ? sampleCandidates : sourcedCandidates

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills(prev => [...prev, skillInput.trim()])
      setSkillInput('')
    }
  }

  const removeSkill = (s: string) => setSkills(prev => prev.filter(sk => sk !== s))

  const toggleSelect = (idx: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const handleSource = async () => {
    if (!jobTitle.trim()) { setError('Please enter a job title'); return }
    setLoading(true)
    setError('')
    setActiveAgentId('69a2cc3f978d93f884782db9')
    try {
      const msg = JSON.stringify({ job_title: jobTitle, description: jobDescription, required_skills: skills, experience_level: experienceLevel, location_type: locationType, location, salary_min: salaryMin, salary_max: salaryMax, department })
      const result = await callAIAgent(msg, '69a2cc3f978d93f884782db9')
      if (result.success) {
        const data = result?.response?.result
        const cands = Array.isArray(data?.candidates) ? data.candidates : []
        setSourcedCandidates(cands)
        setSearchSummary(data?.search_summary ?? '')
      } else {
        setError(result?.error ?? 'Failed to source candidates')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleSendToMatching = () => {
    const selected = candidates.filter((_, i) => selectedIds.has(i))
    if (selected.length > 0) onNavigateToMatching(selected)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Job Description</h2>
          <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Define the role to source matching candidates</p>
        </div>
        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5 space-y-4">
          <div>
            <Label className="text-xs font-medium">Job Title *</Label>
            <Input placeholder="e.g. Senior Software Engineer" value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs font-medium">Job Description</Label>
            <Textarea placeholder="Describe the role, responsibilities, and ideal candidate..." value={jobDescription} onChange={e => setJobDescription(e.target.value)} rows={4} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs font-medium">Required Skills</Label>
            <div className="flex gap-2 mt-1">
              <Input placeholder="Add skill..." value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }} className="flex-1" />
              <button onClick={addSkill} className="px-3 py-2 bg-[hsl(160,30%,93%)] rounded-[0.875rem] hover:bg-[hsl(160,30%,89%)] transition-colors">
                <RiAddLine className="w-4 h-4 text-[hsl(160,85%,35%)]" />
              </button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skills.map(s => (
                  <Badge key={s} variant="secondary" className="gap-1 text-xs">
                    {s}
                    <button onClick={() => removeSkill(s)}><RiCloseLine className="w-3 h-3" /></button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium">Experience Level</Label>
              <Select value={experienceLevel} onValueChange={setExperienceLevel}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="entry">Entry</SelectItem>
                  <SelectItem value="mid">Mid</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                  <SelectItem value="lead">Lead</SelectItem>
                  <SelectItem value="executive">Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium">Location Type</Label>
              <Select value={locationType} onValueChange={setLocationType}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="remote">Remote</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="onsite">On-site</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium">Location</Label>
            <Input placeholder="e.g. San Francisco, CA" value={location} onChange={e => setLocation(e.target.value)} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium">Salary Min ($)</Label>
              <Input type="number" placeholder="100000" value={salaryMin} onChange={e => setSalaryMin(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs font-medium">Salary Max ($)</Label>
              <Input type="number" placeholder="180000" value={salaryMax} onChange={e => setSalaryMax(e.target.value)} className="mt-1" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium">Department</Label>
            <Input placeholder="e.g. Engineering" value={department} onChange={e => setDepartment(e.target.value)} className="mt-1" />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button onClick={handleSource} disabled={loading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
            {loading ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Sourcing Candidates...</> : <><RiSearchLine className="w-4 h-4" /> Source Candidates</>}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Sourced Candidates</h2>
            <p className="text-xs text-[hsl(160,25%,40%)] mt-1">{candidates.length} candidates found</p>
          </div>
          {selectedIds.size > 0 && (
            <button onClick={handleSendToMatching} className="flex items-center gap-1.5 px-3 py-2 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-xs font-medium hover:bg-[hsl(160,85%,30%)] transition-colors">
              Match & Rank ({selectedIds.size}) <RiArrowRightLine className="w-3 h-3" />
            </button>
          )}
        </div>
        {searchSummary && (
          <div className="backdrop-blur-[16px] bg-[hsl(160,30%,93%)]/50 border border-[hsl(160,28%,88%)] rounded-[0.875rem] p-3">
            <p className="text-xs text-[hsl(160,35%,8%)]">{searchSummary}</p>
          </div>
        )}
        <ScrollArea className="h-[calc(100vh-220px)]">
          <div className="space-y-3 pr-2">
            {candidates.length === 0 && !loading && (
              <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-8 text-center">
                <RiSearchLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                <p className="text-sm text-[hsl(160,25%,40%)]">No candidates sourced yet</p>
                <p className="text-xs text-[hsl(160,25%,40%)] mt-1 opacity-70">Fill in the job details and click Source Candidates</p>
              </div>
            )}
            {loading && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 animate-pulse">
                <div className="h-4 bg-[hsl(160,25%,90%)] rounded w-1/3 mb-2" />
                <div className="h-3 bg-[hsl(160,25%,90%)] rounded w-2/3 mb-3" />
                <div className="flex gap-1.5"><div className="h-5 bg-[hsl(160,25%,90%)] rounded-full w-14" /><div className="h-5 bg-[hsl(160,25%,90%)] rounded-full w-16" /><div className="h-5 bg-[hsl(160,25%,90%)] rounded-full w-12" /></div>
              </div>
            ))}
            {candidates.map((c, i) => (
              <div key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-3">
                  <button onClick={() => toggleSelect(i)} className="mt-0.5 flex-shrink-0">
                    {selectedIds.has(i) ? <RiCheckboxLine className="w-5 h-5 text-[hsl(160,85%,35%)]" /> : <RiCheckboxBlankLine className="w-5 h-5 text-[hsl(160,25%,40%)]" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">{c?.name ?? 'Unknown'}</h3>
                      <div className="flex items-center gap-1.5">
                        <div className="relative w-10 h-10">
                          <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,25%,90%)" strokeWidth="3" />
                            <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(160,85%,35%)" strokeWidth="3" strokeDasharray={`${(c?.fit_score ?? 0) * 0.975} 97.5`} strokeLinecap="round" />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-semibold text-[hsl(160,85%,35%)]">{c?.fit_score ?? 0}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[hsl(160,25%,40%)]">{c?.current_title ?? ''} at {c?.current_company ?? ''}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-[hsl(160,25%,40%)]">
                      <span className="flex items-center gap-1"><RiMapPinLine className="w-3 h-3" />{c?.location ?? 'N/A'}</span>
                      <span className="flex items-center gap-1"><RiStarLine className="w-3 h-3" />{c?.years_of_experience ?? 0}y exp</span>
                      <Badge variant="outline" className="text-[9px] h-4">{c?.source_platform ?? 'Web'}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {Array.isArray(c?.key_skills) && c.key_skills.map((sk: string, si: number) => (
                        <Badge key={si} variant="secondary" className="text-[9px]">{sk}</Badge>
                      ))}
                    </div>
                    <p className="text-[11px] text-[hsl(160,25%,40%)] mt-2 leading-relaxed">{c?.fit_summary ?? ''}</p>
                    {c?.profile_url && c.profile_url !== '#' && (
                      <a href={c.profile_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[10px] text-[hsl(160,85%,35%)] mt-1.5 hover:underline">
                        View Profile <RiExternalLinkLine className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
