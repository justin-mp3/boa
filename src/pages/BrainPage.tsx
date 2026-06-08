import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, FileText, Github, Bug, MessageSquare, Pencil,
  ChevronRight, ExternalLink, Clock, Bot, Copy, CheckCircle,
  Plus, BookOpen, Tag
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

function SourceBadge({ source }: { source: string }) {
  const labels: Record<string, string> = {
    github: 'GIT',
    jira: 'JIRA',
    slack: 'SLACK',
    manual: 'MANUAL',
  }
  return (
    <span className="badge-subtle">
      {labels[source.toLowerCase()] || 'MANUAL'}
    </span>
  )
}

interface TreeItemProps {
  label: string
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>
  items?: string[]
  active?: boolean
  onClick?: () => void
}

function TreeItem({ label, icon: Icon, items, active, onClick }: TreeItemProps) {
  const [expanded, setExpanded] = useState(true)
  return (
    <div>
      <button
        onClick={() => { onClick?.(); if (items) setExpanded(!expanded) }}
        className={`flex items-center gap-2 w-full px-2 py-1.5 font-mono-ui text-[12px] uppercase tracking-widest transition-colors ${
          active
            ? 'bg-[var(--red)] text-[var(--void)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.06]'
        }`}
        style={{ borderRadius: 0 }}
      >
        {items && (
          <ChevronRight size={11} strokeWidth={2} className={`transition-transform shrink-0 ${expanded ? 'rotate-90' : ''}`} />
        )}
        <Icon size={12} strokeWidth={2} className="shrink-0" />
        <span className="truncate">{label}</span>
      </button>
      <AnimatePresence>
        {expanded && items && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="ml-4 border-l-2 border-[var(--border-subtle)] pl-2 mt-px space-y-px overflow-hidden"
          >
            {items.map((item, i) => (
              <button
                key={i}
                onClick={onClick}
                className="flex items-center w-full px-2 py-1 font-mono-ui text-[12px] uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-black/[0.05] transition-colors truncate"
                style={{ borderRadius: 0 }}
              >
                <span className="text-[var(--red)] mr-1.5">›</span>
                {item}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function useDragResize(
  initial: number,
  min: number,
  max: number,
) {
  const [width, setWidth] = useState(initial)
  const dragging = useRef(false)
  const lastX = useRef(0)

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    dragging.current = true
    lastX.current = e.clientX

    const onMove = (ev: MouseEvent) => {
      if (!dragging.current) return
      const dx = ev.clientX - lastX.current
      lastX.current = ev.clientX
      setWidth(w => Math.min(max, Math.max(min, w + dx)))
    }
    const onUp = () => {
      dragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [min, max])

  return { width, onMouseDown }
}

function ResizeHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  const [active, setActive] = useState(false)
  return (
    <div
      onMouseDown={onMouseDown}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      className="w-1 shrink-0 cursor-col-resize relative select-none"
      style={{
        borderRight: `2px solid ${active ? 'var(--red)' : 'var(--border-default)'}`,
        transition: 'border-color 0.15s',
      }}
    >
      {/* wider invisible hit area */}
      <div className="absolute inset-y-0 -left-1.5 -right-1.5" />
    </div>
  )
}

export default function BrainPage() {
  const [selectedEntry, setSelectedEntry] = useState(0)
  const [agentView, setAgentView] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSource, setFilterSource] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const sidebar = useDragResize(224, 140, 360)
  const list = useDragResize(288, 180, 480)

  const entries = [
    {
      id: 1,
      title: 'Deployment Process',
      source: 'github',
      lastUpdated: '2 hours ago',
      originalUrl: 'github.com/acme/boa-docs/wiki/Deployment',
      content: `## Deployment Process

All production deployments must follow this process:

1. **Open a deployment PR** with the label ":rocket: deploy"
2. **Require 2 approvals** from senior engineers
3. **Run integration tests** (must pass 100%)
4. **Deploy to staging** first, verify for 30 minutes
5. **Deploy to production** using the blue-green strategy
6. **Monitor for 1 hour** before declaring success

### Restrictions
- No deployments after 4pm Friday
- Critical fixes require incident commander approval
- Database migrations run separately during maintenance window`,
      agentContent: `RULE: deployment_process
SOURCE: github.com/acme/boa-docs/wiki/Deployment
SIGNED_BY: @james (CTO) at 2024-03-15
CONFIDENCE: 0.98
STALENESS: 2 days

STEPS:
- deploy_pr_label: ":rocket: deploy"
- approvals_required: 2
- approval_level: senior
- test_coverage: 100%
- staging_verify_minutes: 30
- strategy: blue_green
- monitoring_minutes: 60

RESTRICTIONS:
- friday_cutoff: "16:00"
- critical_fix_approval: incident_commander
- db_migrations: separate_maintenance_window`,
    },
    {
      id: 2,
      title: 'API Rate Limiting',
      source: 'jira',
      lastUpdated: '1 day ago',
      originalUrl: 'jira.acme.com/browse/BOA-142',
      content: `## API Rate Limiting Policy

To ensure fair usage and system stability:

- **Free tier**: 100 requests/minute
- **Pro tier**: 1,000 requests/minute
- **Enterprise**: 10,000 requests/minute with burst allowance

Rate limits are applied per organization, not per user. When exceeded, return HTTP 429 with a Retry-After header.

Exemptions: Internal tools (identified by service token) bypass rate limits.`,
      agentContent: `RULE: api_rate_limiting
SOURCE: jira.acme.com/browse/BOA-142
SIGNED_BY: @maria (Platform Lead) at 2024-03-10
CONFIDENCE: 0.95
STALENESS: 1 day

LIMITS:
- free: 100/min
- pro: 1000/min
- enterprise: 10000/min + burst

SCOPE: per_organization
EXCEEDED_RESPONSE: HTTP 429 + Retry-After
EXEMPTIONS:
- internal_tools: bypass (service_token)`,
    },
    {
      id: 3,
      title: 'Cache Migration Decision',
      source: 'slack',
      lastUpdated: '3 days ago',
      originalUrl: 'acme.slack.com/archives/C0123/p1710000000',
      content: `## Cache Layer Migration: Redis to Valkey

**Decision made in #engineering on March 8, 2024:**

After evaluating alternatives (KeyDB, Dragonfly, Valkey), the team decided to migrate from Redis to Valkey:

- **License compatibility**: Valkey is BSD-3, avoiding Redis SSPL concerns
- **Performance**: Benchmarks show 15% better P99 latencies under our workload
- **Compatibility**: Drop-in replacement, minimal code changes
- **Community**: AWS-backed, growing contributor base

**Timeline**: Q2 2024, starting with non-production environments.`,
      agentContent: `DECISION: cache_migration_redis_to_valkey
SOURCE: slack #engineering thread
SIGNED_BY: @alex (Staff Eng) at 2024-03-08
CONFIDENCE: 0.92
STALENESS: 3 days

ALTERNATIVES_CONSIDERED:
- KeyDB: rejected (single maintainer)
- Dragonfly: rejected (memory overhead)
- Valkey: selected

RATIONALE:
- license: BSD-3 (no SSPL)
- perf: +15% P99 vs Redis
- compat: drop-in replacement
- community: AWS-backed

TIMELINE: Q2_2024`,
    },
    {
      id: 4,
      title: 'Onboarding Checklist v3',
      source: 'manual',
      lastUpdated: '5 days ago',
      originalUrl: 'boa.acme.com/docs/onboarding',
      content: `## Onboarding Checklist (v3)

Welcome to the team! Here's everything you need:

### Day 1
- [ ] Laptop setup with company MDM
- [ ] Join #engineering, #deployments, #incidents on Slack
- [ ] Get added to GitHub org and Jira workspace
- [ ] Pair with your onboarding buddy

### Week 1
- [ ] Complete security training module
- [ ] Review deployment process doc
- [ ] Shadow an on-call rotation (observe only)
- [ ] Submit your first PR (docs update is fine!)

### Week 2-4
- [ ] Take ownership of a "good first issue"
- [ ] Attend architecture deep-dive session
- [ ] Sign off on coding standards`,
      agentContent: `PROCESS: onboarding_checklist_v3
SOURCE: boa.acme.com/docs/onboarding
SIGNED_BY: @hr-team at 2024-03-05
CONFIDENCE: 0.89
STALENESS: 5 days

DAY_1:
- laptop_mdm: required
- slack_channels: ["#engineering", "#deployments", "#incidents"]
- github_org: add
- jira_workspace: add
- buddy_pairing: required

WEEK_1:
- security_training: complete
- deployment_doc: review
- oncall_shadow: observe
- first_pr: submit

WEEK_2_4:
- first_issue: own
- architecture_session: attend
- coding_standards: sign`,
    },
    {
      id: 5,
      title: 'Incident Response Playbook',
      source: 'github',
      lastUpdated: '1 week ago',
      originalUrl: 'github.com/acme/runbooks/blob/main/incidents.md',
      content: `## Incident Response Playbook

### Severity Levels
- **SEV-1**: Complete service outage, data loss, security breach
- **SEV-2**: Major feature degraded, significant customer impact
- **SEV-3**: Minor issue, workaround exists

### Response Times
- SEV-1: Page immediately, 15-min response
- SEV-2: Page within 30 min, 1-hour response
- SEV-3: Ticket during business hours

### Roles
- **Incident Commander**: Coordinates response, makes decisions
- **Communications Lead**: Customer + internal updates
- **Technical Lead**: Investigates root cause`,
      agentContent: `PLAYBOOK: incident_response
SOURCE: github.com/acme/runbooks/incidents.md
SIGNED_BY: @sre-team at 2024-02-28
CONFIDENCE: 0.97
STALENESS: 1 week

SEVERITY:
- SEV-1: outage | data_loss | breach
- SEV-2: degraded | significant_impact
- SEV-3: minor | workaround

RESPONSE:
- SEV-1: page_immediate, 15min_response
- SEV-2: page_30min, 1hr_response
- SEV-3: ticket_business_hours

ROLES:
- commander: coordinates, decides
- comms: customer + internal updates
- tech_lead: root_cause investigation`,
    },
  ]

  const filteredEntries = entries.filter(e => {
    const matchesSearch = !searchQuery || e.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = !filterSource || e.source === filterSource
    return matchesSearch && matchesFilter
  })

  const selected = entries[selectedEntry] || entries[0]

  const handleCopy = () => {
    navigator.clipboard.writeText(agentView ? selected.agentContent : selected.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const filters = [
    { key: null, label: 'ALL' },
    { key: 'github', label: 'GIT' },
    { key: 'jira', label: 'JIRA' },
    { key: 'slack', label: 'SLACK' },
    { key: 'manual', label: 'MANUAL' },
  ]

  return (
    <div className="flex h-[calc(100dvh)]">
      {/* TREE SIDEBAR */}
      <aside style={{ width: sidebar.width }} className="shrink-0 overflow-y-auto bg-[var(--surface)]">
        <div className="flex items-center justify-between px-3 py-3 border-b-2 border-[var(--border-default)]">
          <span className="font-mono-ui text-[12px] uppercase tracking-widest text-[var(--text-muted)]">[ Browse ]</span>
          <button className="w-6 h-6 flex items-center justify-center border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--red)] hover:border-[var(--red)] transition-colors" style={{ borderRadius: 0 }}>
            <Plus size={12} strokeWidth={2} />
          </button>
        </div>

        <div className="relative p-2 border-b border-[var(--border-subtle)]">
          <Search size={11} strokeWidth={2} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="SEARCH..."
            className="w-full pl-7 pr-2 py-1.5 bg-[var(--surface-elevated)] border border-[var(--border-default)] font-mono-ui text-[12px] uppercase tracking-widest text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--red)]"
            style={{ borderRadius: 0 }}
          />
        </div>

        <div className="flex flex-wrap gap-px p-2 border-b border-[var(--border-subtle)] bg-[var(--border-subtle)]">
          {filters.map(f => (
            <button
              key={f.label}
              onClick={() => setFilterSource(f.key)}
              className={`font-mono-ui text-[12px] tracking-widest px-2 py-1 transition-colors ${
                filterSource === f.key
                  ? 'bg-[var(--red)] text-[var(--void)]'
                  : 'bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
              style={{ borderRadius: 0 }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="py-1">
          <TreeItem label="Guides" icon={BookOpen} items={['Getting Started', 'API Authentication', 'Webhooks']} active onClick={() => setSelectedEntry(0)} />
          <TreeItem label="Engineering" icon={Tag} items={['Deployment Process', 'Onboarding', 'Coding Standards']} onClick={() => setSelectedEntry(0)} />
          <TreeItem label="API Reference" icon={FileText} items={['Rate Limiting', 'Error Codes', 'Pagination']} onClick={() => setSelectedEntry(1)} />
          <TreeItem label="Decisions" icon={CheckCircle} items={['Cache Migration', 'Auth Provider', 'Database Choice']} onClick={() => setSelectedEntry(2)} />
          <TreeItem label="Runbooks" icon={ExternalLink} items={['Incident Response', 'Rollback', 'Escalation']} onClick={() => setSelectedEntry(4)} />
        </div>
      </aside>

      <ResizeHandle onMouseDown={sidebar.onMouseDown} />

      {/* ENTRIES LIST */}
      <div style={{ width: list.width }} className="shrink-0 overflow-y-auto bg-[var(--surface)]">
        <div className="px-4 py-3 border-b-2 border-[var(--border-default)]">
          <h2 className="section-title bracket-label">Entries</h2>
          <p className="font-mono-ui text-[12px] text-[var(--text-muted)] mt-0.5 uppercase tracking-widest">{filteredEntries.length} total</p>
        </div>
        <div>
          {filteredEntries.map(entry => (
            <button
              key={entry.id}
              onClick={() => setSelectedEntry(entries.indexOf(entry))}
              className={`w-full text-left px-4 py-3 border-b border-[var(--border-subtle)] transition-colors ${
                selected.id === entry.id
                  ? 'bg-[var(--surface-elevated)] border-l-2 border-l-[var(--red)]'
                  : 'hover:bg-black/[0.04] border-l-2 border-l-transparent'
              }`}
              style={{ borderRadius: 0 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <SourceBadge source={entry.source} />
                <span className="font-mono-ui text-[12px] text-[var(--text-muted)]">{entry.lastUpdated}</span>
              </div>
              <h3 className={`font-display text-[12px] tracking-wider uppercase ${selected.id === entry.id ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                {entry.title}
              </h3>
            </button>
          ))}
        </div>
      </div>

      <ResizeHandle onMouseDown={list.onMouseDown} />

      {/* DETAIL VIEW */}
      <div className="flex-1 overflow-y-auto bg-[var(--void)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
          >
            {/* STICKY HEADER */}
            <div className="sticky top-0 bg-[var(--void)] border-b-2 border-[var(--border-default)] px-6 py-3 z-10">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <SourceBadge source={selected.source} />
                  <h1 className="font-display text-[14px] tracking-widest text-[var(--text-primary)] truncate uppercase">{selected.title}</h1>
                </div>
                <div className="flex items-center gap-px shrink-0">
                  <button
                    onClick={() => setAgentView(!agentView)}
                    className={`flex items-center gap-1.5 font-mono-ui text-[12px] px-3 py-2 uppercase tracking-widest transition-colors ${
                      agentView
                        ? 'bg-[var(--red)] text-[var(--void)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/[0.06] border border-[var(--border-default)]'
                    }`}
                    style={{ borderRadius: 0 }}
                  >
                    <Bot size={12} strokeWidth={2} />
                    {agentView ? 'AGENT' : 'HUMAN'}
                  </button>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 font-mono-ui text-[12px] px-3 py-2 uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/[0.06] border border-[var(--border-default)] transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    {copied ? <CheckCircle size={12} className="text-[var(--terminal-green)]" /> : <Copy size={12} strokeWidth={2} />}
                    {copied ? 'COPIED' : 'COPY'}
                  </button>
                  <a
                    href={`https://${selected.originalUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 font-mono-ui text-[12px] px-3 py-2 uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/[0.06] border border-[var(--border-default)] transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    <ExternalLink size={12} strokeWidth={2} />
                    SOURCE
                  </a>
                  <button
                    className="flex items-center gap-1.5 font-mono-ui text-[12px] px-3 py-2 uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/[0.06] border border-[var(--border-default)] transition-colors"
                    style={{ borderRadius: 0 }}
                  >
                    <Pencil size={12} strokeWidth={2} />
                    EDIT
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <span className="font-mono-ui text-[12px] text-[var(--text-muted)] flex items-center gap-1 uppercase tracking-widest">
                  <Clock size={10} /> Updated {selected.lastUpdated}
                </span>
                <span className="font-mono-ui text-[12px] text-[var(--terminal-green)] flex items-center gap-1 uppercase tracking-widest">
                  <CheckCircle size={10} /> Verified
                </span>
              </div>
            </div>

            {/* CONTENT */}
            <div className="px-6 py-6 max-w-2xl">
              {agentView ? (
                <div className="border-2 border-[var(--border-default)] p-4 bg-[var(--surface)]">
                  <div className="font-mono-ui text-[12px] text-[var(--red)] uppercase tracking-widest mb-3 border-b border-[var(--border-default)] pb-2">
                    {'>>> AGENT PAYLOAD ///'}
                  </div>
                  <pre className="font-mono-ui text-[12px] text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap overflow-x-auto">
                    {selected.agentContent}
                  </pre>
                </div>
              ) : (
                <div className="font-mono-ui text-[13px] text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {selected.content}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
