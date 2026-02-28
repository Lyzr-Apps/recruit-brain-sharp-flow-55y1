'use client'

import React, { useState } from 'react'
import { RiMoneyDollarCircleLine, RiFileTextLine, RiLoader4Line, RiDownloadLine, RiCheckLine, RiBarChartLine, RiShieldLine } from 'react-icons/ri'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { callAIAgent } from '@/lib/aiAgent'

interface CompensationSectionProps {
  sampleMode: boolean
  setActiveAgentId: (id: string | null) => void
}

const COMP_AGENT = '69a2cc41978d93f884782dbf'
const OFFER_AGENT = '69a2cc42235ba026f0ab614c'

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

function formatCurrency(v: number | string | undefined) {
  if (!v) return '$0'
  const num = typeof v === 'string' ? parseFloat(v) : v
  return isNaN(num) ? '$0' : `$${num.toLocaleString()}`
}

const tierColors: Record<string, string> = {
  'Conservative': 'border-blue-200 bg-blue-50/50',
  'Competitive': 'border-green-200 bg-green-50/50',
  'Premium': 'border-purple-200 bg-purple-50/50',
}

export default function CompensationSection({ sampleMode, setActiveAgentId }: CompensationSectionProps) {
  const [compForm, setCompForm] = useState({ roleTitle: '', location: '', candidateName: '', currentComp: '', expectedComp: '', budgetMin: '', budgetMax: '', yearsExp: '' })
  const [compLoading, setCompLoading] = useState(false)
  const [compError, setCompError] = useState('')
  const [compResult, setCompResult] = useState<any>(null)

  const [offerForm, setOfferForm] = useState({ candidateName: '', roleTitle: '', department: '', startDate: '', baseSalary: '', bonusPct: '', equity: '', benefits: '', workArrangement: '', reportingTo: '', specialTerms: '' })
  const [offerLoading, setOfferLoading] = useState(false)
  const [offerError, setOfferError] = useState('')
  const [offerResult, setOfferResult] = useState<any>(null)
  const [offerFiles, setOfferFiles] = useState<any[]>([])

  const handleComp = async () => {
    if (!compForm.roleTitle) { setCompError('Role title is required'); return }
    setCompLoading(true); setCompError('')
    setActiveAgentId(COMP_AGENT)
    try {
      const msg = JSON.stringify({ role_title: compForm.roleTitle, location: compForm.location, candidate_name: compForm.candidateName, current_compensation: compForm.currentComp, expected_compensation: compForm.expectedComp, budget_min: compForm.budgetMin, budget_max: compForm.budgetMax, years_of_experience: compForm.yearsExp })
      const result = await callAIAgent(msg, COMP_AGENT)
      if (result.success) setCompResult(result?.response?.result)
      else setCompError(result?.error ?? 'Analysis failed')
    } catch { setCompError('Network error') }
    finally { setCompLoading(false); setActiveAgentId(null) }
  }

  const handleOffer = async () => {
    if (!offerForm.candidateName || !offerForm.roleTitle) { setOfferError('Candidate name and role title are required'); return }
    setOfferLoading(true); setOfferError('')
    setActiveAgentId(OFFER_AGENT)
    try {
      const msg = JSON.stringify({ candidate_name: offerForm.candidateName, role_title: offerForm.roleTitle, department: offerForm.department, start_date: offerForm.startDate, base_salary: offerForm.baseSalary, bonus_percentage: offerForm.bonusPct, equity: offerForm.equity, benefits: offerForm.benefits, work_arrangement: offerForm.workArrangement, reporting_to: offerForm.reportingTo, special_terms: offerForm.specialTerms })
      const result = await callAIAgent(msg, OFFER_AGENT)
      if (result.success) {
        setOfferResult(result?.response?.result)
        const files = result?.module_outputs?.artifact_files
        setOfferFiles(Array.isArray(files) ? files : [])
      } else setOfferError(result?.error ?? 'Failed to generate offer')
    } catch { setOfferError('Network error') }
    finally { setOfferLoading(false); setActiveAgentId(null) }
  }

  const md = compResult?.market_data
  const rp = compResult?.recommended_package

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Compensation & Offers</h2>
        <p className="text-xs text-[hsl(160,25%,40%)] mt-1">Negotiate compensation and generate offer letters</p>
      </div>

      <Tabs defaultValue="compensation" className="space-y-4">
        <TabsList className="bg-[hsl(160,30%,93%)]">
          <TabsTrigger value="compensation" className="text-xs gap-1.5"><RiMoneyDollarCircleLine className="w-3.5 h-3.5" /> Compensation</TabsTrigger>
          <TabsTrigger value="offer" className="text-xs gap-1.5"><RiFileTextLine className="w-3.5 h-3.5" /> Offer Letter</TabsTrigger>
        </TabsList>

        <TabsContent value="compensation">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Compensation Analysis</h3>
              <div><Label className="text-xs">Role Title *</Label><Input placeholder="Senior Software Engineer" value={compForm.roleTitle} onChange={e => setCompForm(p => ({ ...p, roleTitle: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-xs">Location</Label><Input placeholder="San Francisco, CA" value={compForm.location} onChange={e => setCompForm(p => ({ ...p, location: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-xs">Candidate Name</Label><Input placeholder="Alice Chen" value={compForm.candidateName} onChange={e => setCompForm(p => ({ ...p, candidateName: e.target.value }))} className="mt-1" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Current Comp ($)</Label><Input type="number" placeholder="150000" value={compForm.currentComp} onChange={e => setCompForm(p => ({ ...p, currentComp: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Expected ($)</Label><Input type="number" placeholder="180000" value={compForm.expectedComp} onChange={e => setCompForm(p => ({ ...p, expectedComp: e.target.value }))} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Budget Min ($)</Label><Input type="number" placeholder="140000" value={compForm.budgetMin} onChange={e => setCompForm(p => ({ ...p, budgetMin: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Budget Max ($)</Label><Input type="number" placeholder="200000" value={compForm.budgetMax} onChange={e => setCompForm(p => ({ ...p, budgetMax: e.target.value }))} className="mt-1" /></div>
              </div>
              <div><Label className="text-xs">Years of Experience</Label><Input type="number" placeholder="8" value={compForm.yearsExp} onChange={e => setCompForm(p => ({ ...p, yearsExp: e.target.value }))} className="mt-1" /></div>
              {compError && <p className="text-xs text-red-500">{compError}</p>}
              <button onClick={handleComp} disabled={compLoading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
                {compLoading ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Analyzing...</> : <><RiBarChartLine className="w-4 h-4" /> Get Guidance</>}
              </button>
            </div>

            <div className="lg:col-span-2">
              {compResult ? (
                <ScrollArea className="h-[calc(100vh-280px)]">
                  <div className="space-y-4 pr-2">
                    {md && (
                      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                        <h4 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-3">Market Data: {md?.role_title ?? ''} - {md?.location ?? ''}</h4>
                        <div className="space-y-2">
                          {[{ label: '25th Percentile', value: md?.percentile_25 }, { label: '50th Percentile', value: md?.percentile_50 }, { label: '75th Percentile', value: md?.percentile_75 }, { label: '90th Percentile', value: md?.percentile_90 }].map((p, i) => (
                            <div key={i} className="flex items-center gap-3">
                              <span className="text-[10px] text-[hsl(160,25%,40%)] w-24">{p.label}</span>
                              <div className="flex-1 h-2 bg-[hsl(160,25%,90%)] rounded-full overflow-hidden">
                                <div className="h-full bg-[hsl(160,85%,35%)] rounded-full" style={{ width: `${Math.min(((typeof p.value === 'number' ? p.value : 0) / (typeof md?.percentile_90 === 'number' ? md.percentile_90 : 300000)) * 100, 100)}%` }} />
                              </div>
                              <span className="text-xs font-medium text-[hsl(160,35%,8%)] w-20 text-right">{formatCurrency(p.value)}</span>
                            </div>
                          ))}
                        </div>
                        {Array.isArray(md?.data_sources) && md.data_sources.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">{md.data_sources.map((s: string, i: number) => <Badge key={i} variant="outline" className="text-[8px]">{s}</Badge>)}</div>
                        )}
                      </div>
                    )}

                    {rp && (
                      <div className="backdrop-blur-[16px] bg-[hsl(160,30%,93%)]/50 border border-[hsl(160,28%,88%)] rounded-[0.875rem] p-4">
                        <h4 className="text-xs font-semibold text-[hsl(160,85%,35%)] mb-3">Recommended Package</h4>
                        <div className="grid grid-cols-4 gap-3 text-center">
                          <div><p className="text-lg font-bold text-[hsl(160,35%,8%)]">{formatCurrency(rp?.base_salary)}</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Base Salary</p></div>
                          <div><p className="text-lg font-bold text-[hsl(160,35%,8%)]">{rp?.bonus_percentage ?? 0}%</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Bonus</p></div>
                          <div><p className="text-lg font-bold text-[hsl(160,35%,8%)]">{formatCurrency(rp?.equity_value)}</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Equity</p></div>
                          <div><p className="text-lg font-bold text-[hsl(160,85%,35%)]">{formatCurrency(rp?.total_compensation)}</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Total Comp</p></div>
                        </div>
                        {rp?.justification && <p className="text-[11px] text-[hsl(160,25%,40%)] mt-3 leading-relaxed">{rp.justification}</p>}
                      </div>
                    )}

                    {Array.isArray(compResult?.package_options) && compResult.package_options.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {compResult.package_options.map((opt: any, i: number) => (
                          <div key={i} className={`backdrop-blur-[16px] bg-white/75 border rounded-[0.875rem] shadow-md p-4 ${tierColors[opt?.tier ?? ''] ?? 'border-[hsl(160,28%,88%)]'}`}>
                            <h5 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-2">{opt?.tier ?? `Option ${i + 1}`}</h5>
                            <div className="space-y-1 text-[11px] text-[hsl(160,25%,40%)]">
                              <p>Base: {formatCurrency(opt?.base_salary)}</p>
                              <p>Bonus: {formatCurrency(opt?.bonus)}</p>
                              <p>Equity: {formatCurrency(opt?.equity)}</p>
                              <p className="font-semibold text-[hsl(160,35%,8%)]">Total: {formatCurrency(opt?.total)}</p>
                            </div>
                            {opt?.description && <p className="text-[10px] text-[hsl(160,25%,40%)] mt-2">{opt.description}</p>}
                          </div>
                        ))}
                      </div>
                    )}

                    {compResult?.negotiation_strategy && (
                      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                        <h4 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-3">Negotiation Strategy</h4>
                        {Array.isArray(compResult.negotiation_strategy?.talking_points) && (
                          <div className="mb-3"><p className="text-[10px] font-semibold text-[hsl(160,85%,35%)] uppercase mb-1">Talking Points</p>
                            {compResult.negotiation_strategy.talking_points.map((tp: string, i: number) => (
                              <div key={i} className="flex items-start gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-1"><RiCheckLine className="w-3 h-3 text-[hsl(160,85%,35%)] flex-shrink-0 mt-0.5" />{tp}</div>
                            ))}
                          </div>
                        )}
                        {Array.isArray(compResult.negotiation_strategy?.counter_offer_responses) && (
                          <div className="mb-3"><p className="text-[10px] font-semibold text-orange-600 uppercase mb-1">Counter-Offer Responses</p>
                            {compResult.negotiation_strategy.counter_offer_responses.map((r: string, i: number) => (
                              <div key={i} className="flex items-start gap-1.5 text-[11px] text-[hsl(160,35%,8%)] mb-1"><RiShieldLine className="w-3 h-3 text-orange-500 flex-shrink-0 mt-0.5" />{r}</div>
                            ))}
                          </div>
                        )}
                        {compResult.negotiation_strategy?.risk_assessment && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 mt-2">
                            <p className="text-[10px] font-semibold text-yellow-800 mb-0.5">Risk Assessment</p>
                            <p className="text-[11px] text-yellow-700">{compResult.negotiation_strategy.risk_assessment}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {compResult?.summary && (
                      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-4">
                        <h4 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-2">Summary</h4>
                        <div className="text-[hsl(160,25%,40%)]">{renderMarkdown(compResult.summary)}</div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              ) : (
                <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-10 text-center">
                  <RiMoneyDollarCircleLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                  <p className="text-sm text-[hsl(160,25%,40%)]">No compensation data yet</p>
                  <p className="text-xs text-[hsl(160,25%,40%)] mt-1 opacity-70">Enter role details to get market-based compensation guidance</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="offer">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Generate Offer Letter</h3>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Candidate Name *</Label><Input placeholder="Alice Chen" value={offerForm.candidateName} onChange={e => setOfferForm(p => ({ ...p, candidateName: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Role Title *</Label><Input placeholder="Sr. Software Engineer" value={offerForm.roleTitle} onChange={e => setOfferForm(p => ({ ...p, roleTitle: e.target.value }))} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Department</Label><Input placeholder="Engineering" value={offerForm.department} onChange={e => setOfferForm(p => ({ ...p, department: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Start Date</Label><Input type="date" value={offerForm.startDate} onChange={e => setOfferForm(p => ({ ...p, startDate: e.target.value }))} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><Label className="text-xs">Base Salary ($)</Label><Input type="number" placeholder="175000" value={offerForm.baseSalary} onChange={e => setOfferForm(p => ({ ...p, baseSalary: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Bonus %</Label><Input type="number" placeholder="15" value={offerForm.bonusPct} onChange={e => setOfferForm(p => ({ ...p, bonusPct: e.target.value }))} className="mt-1" /></div>
                <div><Label className="text-xs">Equity</Label><Input placeholder="50000 RSUs" value={offerForm.equity} onChange={e => setOfferForm(p => ({ ...p, equity: e.target.value }))} className="mt-1" /></div>
              </div>
              <div><Label className="text-xs">Benefits</Label><Input placeholder="Health, Dental, 401k, PTO..." value={offerForm.benefits} onChange={e => setOfferForm(p => ({ ...p, benefits: e.target.value }))} className="mt-1" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label className="text-xs">Work Arrangement</Label>
                  <Select value={offerForm.workArrangement} onValueChange={v => setOfferForm(p => ({ ...p, workArrangement: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Remote">Remote</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                      <SelectItem value="On-site">On-site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Reporting To</Label><Input placeholder="VP of Engineering" value={offerForm.reportingTo} onChange={e => setOfferForm(p => ({ ...p, reportingTo: e.target.value }))} className="mt-1" /></div>
              </div>
              <div><Label className="text-xs">Special Terms</Label><Textarea placeholder="Any special terms or conditions..." value={offerForm.specialTerms} onChange={e => setOfferForm(p => ({ ...p, specialTerms: e.target.value }))} rows={2} className="mt-1" /></div>
              {offerError && <p className="text-xs text-red-500">{offerError}</p>}
              <button onClick={handleOffer} disabled={offerLoading} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20 disabled:opacity-60">
                {offerLoading ? <><RiLoader4Line className="w-4 h-4 animate-spin" /> Drafting...</> : <><RiFileTextLine className="w-4 h-4" /> Draft Offer Letter</>}
              </button>
            </div>

            <div>
              {offerResult ? (
                <ScrollArea className="h-[calc(100vh-280px)]">
                  <div className="space-y-4 pr-2">
                    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-[hsl(160,35%,8%)]">Offer for {offerResult?.candidate_name ?? 'Candidate'}</h3>
                        <Badge variant="secondary" className="text-[9px]">{offerResult?.work_arrangement ?? 'N/A'}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-[hsl(160,25%,40%)] mb-3">
                        <p>Role: {offerResult?.role_title ?? 'N/A'}</p>
                        <p>Department: {offerResult?.department ?? 'N/A'}</p>
                        <p>Start: {offerResult?.start_date ?? 'N/A'}</p>
                        <p>Reports to: {offerResult?.reporting_to ?? 'N/A'}</p>
                        {offerResult?.acceptance_deadline && <p>Deadline: {offerResult.acceptance_deadline}</p>}
                      </div>
                      {offerResult?.compensation && (
                        <div className="grid grid-cols-4 gap-2 text-center bg-[hsl(160,30%,93%)]/50 rounded-lg p-3 mb-3">
                          <div><p className="text-sm font-bold text-[hsl(160,35%,8%)]">{formatCurrency(offerResult.compensation?.base_salary)}</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Base</p></div>
                          <div><p className="text-sm font-bold text-[hsl(160,35%,8%)]">{offerResult.compensation?.bonus_percentage ?? 0}%</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Bonus</p></div>
                          <div><p className="text-sm font-bold text-[hsl(160,35%,8%)]">{formatCurrency(offerResult.compensation?.equity)}</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Equity</p></div>
                          <div><p className="text-sm font-bold text-[hsl(160,85%,35%)]">{formatCurrency(offerResult.compensation?.total_compensation)}</p><p className="text-[9px] text-[hsl(160,25%,40%)]">Total</p></div>
                        </div>
                      )}
                      {Array.isArray(offerResult?.benefits_summary) && offerResult.benefits_summary.length > 0 && (
                        <div className="mb-3"><p className="text-[10px] font-semibold text-[hsl(160,35%,8%)] mb-1">Benefits</p>
                          <div className="flex flex-wrap gap-1">{offerResult.benefits_summary.map((b: string, i: number) => <Badge key={i} variant="secondary" className="text-[9px]">{b}</Badge>)}</div>
                        </div>
                      )}
                      {Array.isArray(offerResult?.special_terms) && offerResult.special_terms.length > 0 && (
                        <div className="mb-3"><p className="text-[10px] font-semibold text-[hsl(160,35%,8%)] mb-1">Special Terms</p>
                          {offerResult.special_terms.map((t: string, i: number) => <p key={i} className="text-[11px] text-[hsl(160,25%,40%)]">- {t}</p>)}
                        </div>
                      )}
                    </div>
                    {offerResult?.offer_letter_text && (
                      <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
                        <h4 className="text-xs font-semibold text-[hsl(160,35%,8%)] mb-3">Offer Letter Preview</h4>
                        <div className="bg-white border border-[hsl(160,28%,88%)] rounded-lg p-4 text-[hsl(160,25%,40%)]">
                          {renderMarkdown(offerResult.offer_letter_text)}
                        </div>
                      </div>
                    )}
                    {offerFiles.length > 0 && (
                      <div className="flex gap-2">{offerFiles.map((f: any, i: number) => (
                        <a key={i} href={f?.file_url ?? '#'} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-2 bg-[hsl(160,30%,93%)] text-[hsl(160,35%,12%)] rounded-[0.875rem] text-xs font-medium hover:bg-[hsl(160,30%,89%)] transition-colors">
                          <RiDownloadLine className="w-3.5 h-3.5" />{f?.name ?? `Document ${i + 1}`}
                        </a>
                      ))}</div>
                    )}
                  </div>
                </ScrollArea>
              ) : (
                <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-10 text-center">
                  <RiFileTextLine className="w-10 h-10 text-[hsl(160,25%,40%)] mx-auto mb-3 opacity-30" />
                  <p className="text-sm text-[hsl(160,25%,40%)]">No offer letter drafted yet</p>
                  <p className="text-xs text-[hsl(160,25%,40%)] mt-1 opacity-70">Fill in the details to generate a professional offer letter</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
