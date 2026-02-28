'use client'

import React, { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { RiBriefcaseLine, RiTeamLine, RiFileListLine, RiCalendarLine, RiFileTextLine, RiPulseLine } from 'react-icons/ri'

import Sidebar from './sections/Sidebar'
import DashboardSection from './sections/DashboardSection'
import SourcingSection from './sections/SourcingSection'
import MatchingSection from './sections/MatchingSection'
import EvaluationSection from './sections/EvaluationSection'
import InterviewSection from './sections/InterviewSection'
import CompensationSection from './sections/CompensationSection'

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const AGENTS = [
  { id: '69a2cc3f978d93f884782db9', name: 'Candidate Sourcing', icon: RiBriefcaseLine, section: 'sourcing' },
  { id: '69a2cc40978d93f884782dbb', name: 'Candidate Matching', icon: RiTeamLine, section: 'matching' },
  { id: '69a2cc40978d93f884782dbd', name: 'Candidate Evaluation', icon: RiFileListLine, section: 'evaluation' },
  { id: '69a2cc62bcf93f8a17ed64bc', name: 'Interview Scheduler', icon: RiCalendarLine, section: 'interviews' },
  { id: '69a2cc7be02cb30386203669', name: 'Interview Analysis', icon: RiCalendarLine, section: 'interviews' },
  { id: '69a2cc41978d93f884782dbf', name: 'Compensation', icon: RiFileTextLine, section: 'compensation' },
  { id: '69a2cc42235ba026f0ab614c', name: 'Offer Letter', icon: RiFileTextLine, section: 'compensation' },
]

export default function Page() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [sourcedCandidates, setSourcedCandidates] = useState<any[]>([])
  const [candidatesForMatching, setCandidatesForMatching] = useState<any[]>([])
  const [matchedCandidates, setMatchedCandidates] = useState<any[]>([])

  const handleNavigateToMatching = (candidates: any[]) => {
    setCandidatesForMatching(candidates)
    setActiveSection('matching')
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardSection onNavigate={setActiveSection} sampleMode={sampleMode} />
      case 'sourcing':
        return <SourcingSection sampleMode={sampleMode} sourcedCandidates={sourcedCandidates} setSourcedCandidates={setSourcedCandidates} setActiveAgentId={setActiveAgentId} onNavigateToMatching={handleNavigateToMatching} />
      case 'matching':
        return <MatchingSection sampleMode={sampleMode} candidatesForMatching={candidatesForMatching} matchedCandidates={matchedCandidates} setMatchedCandidates={setMatchedCandidates} setActiveAgentId={setActiveAgentId} />
      case 'evaluation':
        return <EvaluationSection sampleMode={sampleMode} setActiveAgentId={setActiveAgentId} />
      case 'interviews':
        return <InterviewSection sampleMode={sampleMode} setActiveAgentId={setActiveAgentId} />
      case 'compensation':
        return <CompensationSection sampleMode={sampleMode} setActiveAgentId={setActiveAgentId} />
      default:
        return <DashboardSection onNavigate={setActiveSection} sampleMode={sampleMode} />
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)]">
        <Sidebar activeSection={activeSection} onNavigate={setActiveSection} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)} />

        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <header className="flex items-center justify-between px-6 py-3 border-b border-[hsl(160,28%,88%)] backdrop-blur-[16px] bg-white/60">
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[hsl(160,30%,93%)] rounded-full">
                  <RiPulseLine className="w-3.5 h-3.5 text-[hsl(160,85%,35%)] animate-pulse" />
                  <span className="text-[10px] font-medium text-[hsl(160,35%,8%)]">
                    {AGENTS.find(a => a.id === activeAgentId)?.name ?? 'Agent'} working...
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-[hsl(160,25%,40%)]">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            {renderSection()}
          </main>

          <footer className="px-6 py-3 border-t border-[hsl(160,28%,88%)] backdrop-blur-[16px] bg-white/40">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-[hsl(160,25%,40%)]">Powered by 7 AI Agents</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                {AGENTS.map(agent => {
                  const isActive = activeAgentId === agent.id
                  const Icon = agent.icon
                  return (
                    <button key={agent.id} onClick={() => setActiveSection(agent.section)} className={`flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-medium transition-all ${isActive ? 'bg-[hsl(160,85%,35%)] text-white shadow-sm' : 'bg-white/60 text-[hsl(160,25%,40%)] hover:bg-white/80'}`} title={agent.name}>
                      <Icon className="w-3 h-3" />
                      <span className="hidden xl:inline">{agent.name}</span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  )
}
