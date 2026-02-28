'use client'

import React from 'react'
import { RiBriefcaseLine, RiTeamLine, RiCalendarLine, RiFileTextLine, RiTimeLine, RiCheckLine, RiSearchLine } from 'react-icons/ri'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface DashboardSectionProps {
  onNavigate: (section: string) => void
  sampleMode: boolean
}

const pipelineColumns = [
  { id: 'sourced', label: 'Sourced', color: 'bg-blue-500' },
  { id: 'matched', label: 'Matched', color: 'bg-purple-500' },
  { id: 'screened', label: 'Screened', color: 'bg-yellow-500' },
  { id: 'interviewing', label: 'Interviewing', color: 'bg-orange-500' },
  { id: 'evaluated', label: 'Evaluated', color: 'bg-teal-500' },
  { id: 'offered', label: 'Offered', color: 'bg-[hsl(160,85%,35%)]' },
  { id: 'hired', label: 'Hired', color: 'bg-green-600' },
]

const sampleMetrics = [
  { label: 'Open Roles', value: 12, icon: RiBriefcaseLine, change: '+3 this week' },
  { label: 'Active Candidates', value: 87, icon: RiTeamLine, change: '+15 this week' },
  { label: 'Interviews This Week', value: 8, icon: RiCalendarLine, change: '3 pending' },
  { label: 'Offers Pending', value: 4, icon: RiFileTextLine, change: '2 accepted' },
]

const samplePipeline: Record<string, Array<{ name: string; role: string }>> = {
  sourced: [{ name: 'Alice Chen', role: 'Sr. Engineer' }, { name: 'Bob Martinez', role: 'Product Mgr' }, { name: 'Carol Davis', role: 'Sr. Engineer' }],
  matched: [{ name: 'Dan Kim', role: 'Data Scientist' }, { name: 'Eva Lopez', role: 'UX Designer' }],
  screened: [{ name: 'Frank Zhao', role: 'DevOps Lead' }],
  interviewing: [{ name: 'Grace Obi', role: 'ML Engineer' }, { name: 'Henry Park', role: 'Sr. Engineer' }],
  evaluated: [{ name: 'Iris Wang', role: 'Frontend Dev' }],
  offered: [{ name: 'Jake Thomas', role: 'Tech Lead' }],
  hired: [{ name: 'Kim Patel', role: 'Backend Dev' }],
}

const sampleActivity = [
  { time: '10m ago', text: 'Interview scheduled for Grace Obi', icon: RiCalendarLine },
  { time: '25m ago', text: 'Jake Thomas received offer letter', icon: RiFileTextLine },
  { time: '1h ago', text: 'Dan Kim passed screening assessment', icon: RiCheckLine },
  { time: '2h ago', text: '3 new candidates sourced for Sr. Engineer', icon: RiSearchLine },
  { time: '3h ago', text: 'Kim Patel accepted offer - Hired!', icon: RiCheckLine },
]

const emptyMetrics = [
  { label: 'Open Roles', value: 0, icon: RiBriefcaseLine, change: 'No data yet' },
  { label: 'Active Candidates', value: 0, icon: RiTeamLine, change: 'No data yet' },
  { label: 'Interviews This Week', value: 0, icon: RiCalendarLine, change: 'No data yet' },
  { label: 'Offers Pending', value: 0, icon: RiFileTextLine, change: 'No data yet' },
]

export default function DashboardSection({ onNavigate, sampleMode }: DashboardSectionProps) {
  const metrics = sampleMode ? sampleMetrics : emptyMetrics
  const pipeline = sampleMode ? samplePipeline : {}
  const activity = sampleMode ? sampleActivity : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">Talent Command Center</h1>
          <p className="text-sm text-[hsl(160,25%,40%)] mt-1">Monitor your recruitment pipeline at a glance</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onNavigate('sourcing')} className="flex items-center gap-2 px-4 py-2 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,85%,30%)] transition-colors shadow-md shadow-[hsl(160,85%,35%)]/20">
            <RiBriefcaseLine className="w-4 h-4" /> New Job Listing
          </button>
          <button onClick={() => onNavigate('matching')} className="flex items-center gap-2 px-4 py-2 bg-[hsl(160,30%,93%)] text-[hsl(160,35%,12%)] rounded-[0.875rem] text-sm font-medium hover:bg-[hsl(160,30%,89%)] transition-colors">
            <RiTeamLine className="w-4 h-4" /> View All Candidates
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => {
          const Icon = m.icon
          return (
            <div key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-[0.875rem] bg-[hsl(160,30%,93%)] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[hsl(160,85%,35%)]" />
                </div>
                <span className="text-[10px] font-medium text-[hsl(160,25%,40%)]">{m.change}</span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-[hsl(160,35%,8%)]">{m.value}</p>
              <p className="text-xs text-[hsl(160,25%,40%)] mt-0.5">{m.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
          <h2 className="text-sm font-semibold tracking-tight text-[hsl(160,35%,8%)] mb-4">Recruitment Pipeline</h2>
          <div className="grid grid-cols-7 gap-2">
            {pipelineColumns.map((col) => {
              const candidates = pipeline[col.id] ?? []
              return (
                <div key={col.id} className="min-h-[180px]">
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className={`w-2 h-2 rounded-full ${col.color}`} />
                    <span className="text-[10px] font-semibold text-[hsl(160,35%,8%)] uppercase tracking-wider">{col.label}</span>
                    <Badge variant="secondary" className="text-[9px] h-4 px-1.5">{candidates.length}</Badge>
                  </div>
                  <div className="space-y-1.5">
                    {candidates.map((c, ci) => (
                      <div key={ci} className="bg-white/80 border border-[hsl(160,28%,88%)] rounded-lg p-2">
                        <p className="text-[10px] font-medium text-[hsl(160,35%,8%)] truncate">{c.name}</p>
                        <p className="text-[9px] text-[hsl(160,25%,40%)] truncate">{c.role}</p>
                      </div>
                    ))}
                    {candidates.length === 0 && (
                      <div className="border border-dashed border-[hsl(160,28%,88%)] rounded-lg p-3 text-center">
                        <p className="text-[9px] text-[hsl(160,25%,40%)]">No candidates</p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md p-5">
          <h2 className="text-sm font-semibold tracking-tight text-[hsl(160,35%,8%)] mb-4">Recent Activity</h2>
          {activity.length === 0 ? (
            <div className="text-center py-8">
              <RiTimeLine className="w-8 h-8 text-[hsl(160,25%,40%)] mx-auto mb-2 opacity-40" />
              <p className="text-xs text-[hsl(160,25%,40%)]">No activity yet. Start sourcing candidates to see updates.</p>
            </div>
          ) : (
            <ScrollArea className="h-[220px]">
              <div className="space-y-3">
                {activity.map((a, i) => {
                  const Icon = a.icon
                  return (
                    <div key={i} className="flex gap-2">
                      <div className="w-6 h-6 rounded-full bg-[hsl(160,30%,93%)] flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Icon className="w-3 h-3 text-[hsl(160,85%,35%)]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] text-[hsl(160,35%,8%)] leading-snug">{a.text}</p>
                        <p className="text-[9px] text-[hsl(160,25%,40%)] mt-0.5">{a.time}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>
    </div>
  )
}
