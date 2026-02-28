'use client'

import React from 'react'
import { RiDashboardLine, RiBriefcaseLine, RiTeamLine, RiFileListLine, RiCalendarLine, RiFileTextLine, RiMenuLine, RiArrowLeftSLine, RiUserLine } from 'react-icons/ri'

interface SidebarProps {
  activeSection: string
  onNavigate: (section: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: RiDashboardLine },
  { id: 'sourcing', label: 'Jobs & Sourcing', icon: RiBriefcaseLine },
  { id: 'matching', label: 'Pipeline', icon: RiTeamLine },
  { id: 'evaluation', label: 'Screening', icon: RiFileListLine },
  { id: 'interviews', label: 'Interviews', icon: RiCalendarLine },
  { id: 'compensation', label: 'Offers', icon: RiFileTextLine },
]

export default function Sidebar({ activeSection, onNavigate, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <div className={`h-screen flex flex-col border-r border-[hsl(160,28%,88%)] backdrop-blur-[16px] bg-white/75 transition-all duration-300 ${collapsed ? 'w-[68px]' : 'w-[240px]'}`}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[hsl(160,28%,88%)]">
        {!collapsed && (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-[0.875rem] bg-[hsl(160,85%,35%)] flex items-center justify-center flex-shrink-0">
              <RiTeamLine className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight truncate text-[hsl(160,35%,8%)]">Talent Command</span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[hsl(160,30%,93%)] transition-colors flex-shrink-0"
        >
          {collapsed ? <RiMenuLine className="w-4 h-4 text-[hsl(160,25%,40%)]" /> : <RiArrowLeftSLine className="w-4 h-4 text-[hsl(160,25%,40%)]" />}
        </button>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeSection === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] text-sm font-medium transition-all duration-200 ${isActive ? 'bg-[hsl(160,85%,35%)] text-white shadow-md shadow-[hsl(160,85%,35%)]/20' : 'text-[hsl(160,25%,40%)] hover:bg-[hsl(160,30%,93%)] hover:text-[hsl(160,35%,8%)]'}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="p-3 border-t border-[hsl(160,28%,88%)]">
        <div className={`flex items-center gap-3 px-2 py-2 rounded-[0.875rem] ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-[hsl(160,30%,93%)] flex items-center justify-center flex-shrink-0">
            <RiUserLine className="w-4 h-4 text-[hsl(160,85%,35%)]" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-medium text-[hsl(160,35%,8%)] truncate">HR Manager</p>
              <p className="text-[10px] text-[hsl(160,25%,40%)]">Talent Acquisition</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
