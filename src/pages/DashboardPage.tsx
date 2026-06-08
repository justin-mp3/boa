import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  Github, Bug, MessageSquare, FileText,
  RefreshCw, CheckCircle, AlertCircle, Clock,
  TrendingUp, Database, Zap, ArrowRight,
  GitBranch, Plus, File, ShieldCheck, ShieldAlert, User
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface IntegrationRowProps {
  name: string
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>
  connected: boolean
  items: string[]
  lastSync: string
  status: 'synced' | 'pending' | 'error'
}

function IntegrationRow({ name, icon: Icon, connected, items, lastSync, status }: IntegrationRowProps) {
  const statusLabel = status === 'synced' ? 'SYNCED' : status === 'pending' ? 'PENDING' : 'ERROR'
  const statusColor = status === 'synced' ? 'text-[var(--terminal-green)]' : status === 'pending' ? 'text-[var(--warning)]' : 'text-[var(--red)]'

  return (
    <div className="flex items-start gap-4 py-4 border-b border-[var(--border-subtle)] last:border-0">
      <div className="w-9 h-9 border border-[var(--border-default)] flex items-center justify-center shrink-0 bg-[var(--surface-elevated)]">
        <Icon size={16} strokeWidth={2} className="text-[var(--text-secondary)]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[13px] text-[var(--text-primary)] tracking-wider">{name}</h3>
          <span className="font-mono-ui text-[12px] text-[var(--text-muted)] shrink-0">{lastSync}</span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`font-mono-ui text-[12px] tracking-widest ${statusColor}`}>{statusLabel}</span>
        </div>
        {connected ? (
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
            {items.map((item, i) => (
              <span key={i} className="inline-flex items-center gap-1 font-mono-ui text-[12px] text-[var(--text-muted)] uppercase tracking-wider">
                <GitBranch size={10} strokeWidth={2} />
                {item}
              </span>
            ))}
          </div>
        ) : (
          <button className="flex items-center gap-1 mt-2 font-mono-ui text-[12px] uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--red)] transition-colors border border-[var(--border-default)] px-2 py-1 hover:border-[var(--red)]">
            <Plus size={10} strokeWidth={2} />
            CONNECT
          </button>
        )}
      </div>
    </div>
  )
}

interface ActivityRowProps {
  sourceIcon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>
  action: string
  detail: string
  time: string
}

function ActivityRow({ sourceIcon: Icon, action, detail, time }: ActivityRowProps) {
  return (
    <div className="row-item items-start">
      <div className="w-7 h-7 border border-[var(--border-default)] flex items-center justify-center shrink-0 mt-0.5 bg-[var(--surface-elevated)]">
        <Icon size={12} strokeWidth={2} className="text-[var(--text-muted)]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-[12px] text-[var(--text-primary)] tracking-wider">{action.toUpperCase()}</span>
          <span className="font-mono-ui text-[12px] text-[var(--text-muted)] shrink-0">{time}</span>
        </div>
        <p className="font-mono-ui text-[12px] text-[var(--text-muted)] mt-0.5 truncate">{detail}</p>
      </div>
    </div>
  )
}

// verified = a current team member with authority has explicitly endorsed this fact.
// committed = just means it's in the repo. a previous dev could have written it.
// commit hash traces provenance — who wrote it and when — but not whether it still holds.
const FACTS = [
  { id: 1,  text: 'No deployments after 4pm Friday — policy set after the March prod incident',      repo: 'acme/boa-backend',  file: 'docs/deployment.md',          commitHash: 'a3f9c12', commitAuthor: 'james',  endorsedBy: 'james',  hits: 8,  verified: true,  ago: '2d ago' },
  { id: 2,  text: 'API rate limits are scoped per-organization, not per individual user',             repo: 'acme/boa-backend',  file: 'src/api/rate-limiter.ts',      commitHash: 'e81b047', commitAuthor: 'maria',  endorsedBy: 'james',  hits: 14, verified: true,  ago: '1d ago' },
  { id: 3,  text: 'Cache layer migrated to Valkey — drop-in Redis replacement, BSD-3 licensed',      repo: 'acme/infra',        file: 'cache/config.tf',              commitHash: 'c72d3a9', commitAuthor: 'alex',   endorsedBy: 'alex',   hits: 6,  verified: true,  ago: '3d ago' },
  { id: 4,  text: 'Security training must be completed before first PR is merged',                   repo: 'acme/boa-docs',     file: 'docs/onboarding.md',           commitHash: 'f04e881', commitAuthor: 'sarah',  endorsedBy: null,     hits: 3,  verified: false, ago: '5d ago' },
  { id: 5,  text: 'SEV-1 incidents require incident commander approval for any fix deployment',      repo: 'acme/boa-docs',     file: 'docs/runbooks/incidents.md',   commitHash: '9d1f55c', commitAuthor: 'tom',    endorsedBy: 'james',  hits: 11, verified: true,  ago: '1w ago' },
  { id: 6,  text: 'Auth middleware now issues short-lived JWTs — session tokens no longer persisted',repo: 'acme/boa-backend',  file: 'src/auth/middleware.ts',       commitHash: '2b88f3e', commitAuthor: 'priya',  endorsedBy: null,     hits: 2,  verified: false, ago: '6h ago' },
  { id: 7,  text: 'Staging window is 30 minutes minimum before any production promotion',            repo: 'acme/boa-backend',  file: 'docs/deployment.md',          commitHash: 'a3f9c12', commitAuthor: 'james',  endorsedBy: 'james',  hits: 5,  verified: true,  ago: '2d ago' },
  { id: 8,  text: 'Dragonfly rejected as Redis replacement — memory overhead too high at our scale', repo: 'acme/infra',        file: 'docs/adr/cache-selection.md',  commitHash: 'b19cc40', commitAuthor: 'alex',   endorsedBy: null,     hits: 1,  verified: false, ago: '4h ago' },
  { id: 9,  text: 'On-call rotation: @sarah primary, @tom secondary through end of Q2',              repo: 'acme/infra',        file: 'pagerduty/rotation.yaml',      commitHash: '77a2d6f', commitAuthor: 'sarah',  endorsedBy: 'sarah',  hits: 4,  verified: true,  ago: '3d ago' },
  { id: 10, text: 'Free tier: 100 req/min. Enterprise: 10k req/min with burst. Scoped per org.',     repo: 'acme/boa-backend',  file: 'src/api/rate-limiter.ts',      commitHash: 'e81b047', commitAuthor: 'maria',  endorsedBy: 'james',  hits: 9,  verified: true,  ago: '1d ago' },
]

interface FactRowProps {
  text: string
  repo: string
  file: string
  commitHash: string
  commitAuthor: string
  endorsedBy: string | null
  hits: number
  verified: boolean
  ago: string
}

function FactRow({ text, repo, file, commitHash, commitAuthor, endorsedBy, hits, verified, ago }: FactRowProps) {
  return (
    <div className="grid gap-4 px-5 py-4 border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--hover-overlay-sm)] transition-colors"
      style={{ gridTemplateColumns: '52px 1fr auto' }}>

      {/* Hit count */}
      <div className="flex flex-col items-center justify-center">
        <span className="font-mono-ui text-[18px] font-bold leading-none" style={{ color: hits >= 8 ? 'var(--red)' : 'var(--text-primary)' }}>{hits}</span>
        <span className="font-mono-ui text-[12px] text-[var(--text-muted)] uppercase tracking-widest mt-0.5">hits</span>
      </div>

      {/* Fact body */}
      <div className="min-w-0">
        <p className="font-mono-ui text-[13px] text-[var(--text-primary)] leading-snug">{text}</p>
        {/* Source chain: repo → file → commit → author */}
        <div className="flex items-center gap-0 mt-2 font-mono-ui text-[12px] text-[var(--text-muted)] flex-wrap">
          <span className="inline-flex items-center gap-1 uppercase tracking-wider">
            <GitBranch size={10} strokeWidth={2} />
            {repo}
          </span>
          <span className="mx-1.5 opacity-40">·</span>
          <span className="inline-flex items-center gap-1 uppercase tracking-wider">
            <File size={10} strokeWidth={2} />
            {file}
          </span>
          <span className="mx-1.5 opacity-40">·</span>
          <span className="font-mono text-[11px] opacity-60">{commitHash}</span>
          <span className="mx-1.5 opacity-40">→</span>
          <span className="inline-flex items-center gap-1 uppercase tracking-wider">
            <User size={10} strokeWidth={2} />
            @{commitAuthor}
          </span>
        </div>
      </div>

      {/* Right: badge + endorsement + time */}
      <div className="flex flex-col items-end justify-between gap-2 shrink-0">
        {verified ? (
          <div className="flex flex-col items-end gap-1">
            <span className="inline-flex items-center gap-1 font-mono-ui text-[12px] text-[var(--terminal-green)] uppercase tracking-widest border border-[var(--terminal-green)] px-1.5 py-0.5">
              <ShieldCheck size={10} strokeWidth={2} />
              VERIFIED
            </span>
            {endorsedBy && (
              <span className="font-mono-ui text-[12px] text-[var(--text-muted)] uppercase tracking-wider">
                by @{endorsedBy}
              </span>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-end gap-1">
            <span className="inline-flex items-center gap-1 font-mono-ui text-[12px] text-[var(--warning)] uppercase tracking-widest border border-[var(--warning)] px-1.5 py-0.5">
              <ShieldAlert size={10} strokeWidth={2} />
              NOT ENDORSED
            </span>
            <span className="font-mono-ui text-[12px] text-[var(--text-muted)] uppercase tracking-wider">
              committed by @{commitAuthor}
            </span>
          </div>
        )}
        <span className="font-mono-ui text-[12px] text-[var(--text-muted)]">{ago}</span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [authorFilter, setAuthorFilter] = useState<string | null>(null)

  const integrations = [
    {
      name: 'GitHub', icon: Github,
      connected: true, items: ['boa-frontend', 'boa-backend', 'boa-docs'],
      lastSync: '2m ago', status: 'synced' as const,
    },
    {
      name: 'Jira', icon: Bug,
      connected: true, items: ['BOA-142', 'BOA-138', 'BOA-129'],
      lastSync: '15m ago', status: 'synced' as const,
    },
    {
      name: 'Slack', icon: MessageSquare,
      connected: true, items: ['#engineering', '#deployments', '#incidents'],
      lastSync: '5m ago', status: 'synced' as const,
    },
    {
      name: 'Confluence', icon: FileText,
      connected: false, items: [],
      lastSync: '--', status: 'pending' as const,
    },
  ]

  const activities = [
    { sourceIcon: Github, action: 'New PR merged', detail: 'feat/auth-flow: updated deployment process doc from PR description', time: '2m ago' },
    { sourceIcon: Bug, action: 'Rule extracted', detail: 'BOA-142: API rate limiting at 100 req/min per org tier', time: '15m ago' },
    { sourceIcon: MessageSquare, action: 'Decision captured', detail: '#engineering: migrate from Redis to Valkey for cache layer', time: '32m ago' },
    { sourceIcon: Github, action: 'Wiki updated', detail: 'boa-docs: onboarding checklist v3 with security review step', time: '1h ago' },
    { sourceIcon: Bug, action: 'Issue resolved', detail: 'BOA-138: deployment freeze policy, no deploys after 4pm Fri', time: '2h ago' },
    { sourceIcon: MessageSquare, action: 'Alert acknowledged', detail: '#incidents: PagerDuty rotation updated, on-call @sarah', time: '3h ago' },
  ]

  const stats = [
    { label: 'Total entries', value: '1,247', change: '+23 today', icon: Database },
    { label: 'Sources', value: '3/4', change: 'Confluence pending', icon: Zap },
    { label: 'Agents synced', value: '12', change: '+2 this week', icon: TrendingUp },
    { label: 'Verified rules', value: '892', change: '98% confidence', icon: CheckCircle },
  ]

  const pendingItems = [
    'Rule conflict: "API timeout" differs between Jira BOA-129 and GitHub wiki',
    'Stale entry: deployment process last updated 90 days ago',
    'Unverified: new onboarding doc needs owner signature',
  ]

  return (
    <div className="page-shell">
      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1 className="page-title">[ Dashboard ]</h1>
          <p className="page-subtitle">/// Last synced 2 minutes ago</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 bg-[var(--red)] text-[var(--void)] font-mono-ui text-[12px] uppercase tracking-widest font-bold hover:bg-[#ff2a2a] transition-colors"
          onClick={() => navigate('/ask')}
          style={{ borderRadius: 0 }}
        >
          <Zap size={13} strokeWidth={2} />
          ASK AI
        </button>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-default)] mb-10">
        {stats.map(stat => (
          <div key={stat.label} className="bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="stat-label">[ {stat.label.toUpperCase()} ]</span>
              <stat.icon size={13} strokeWidth={2} className="text-[var(--text-muted)]" />
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="font-mono-ui text-[12px] text-[var(--red)] mt-2 uppercase tracking-wider">{stat.change}</div>
          </div>
        ))}
      </div>

      {/* FACT FEED */}
      <section className="mb-10 border-2 border-[var(--border-default)] bg-[var(--surface)]">
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-[var(--border-default)]">
          <h2 className="section-title bracket-label">Knowledge propagation</h2>
          <span className="font-mono-ui text-[12px] text-[var(--text-muted)] uppercase tracking-widest">
            {FACTS.filter(f => !authorFilter || f.author === authorFilter).length} facts
          </span>
        </div>

        {/* Author filter */}
        <div className="flex items-center gap-px px-5 py-2.5 border-b border-[var(--border-default)] bg-[var(--void)] flex-wrap">
          <span className="font-mono-ui text-[12px] text-[var(--text-muted)] uppercase tracking-widest mr-3">Filter by author</span>
          {['All', ...Array.from(new Set(FACTS.map(f => f.author)))].map(a => {
            const key = a === 'All' ? null : a
            return (
              <button
                key={a}
                onClick={() => setAuthorFilter(key)}
                className="px-2.5 py-1 font-mono-ui text-[12px] uppercase tracking-widest transition-colors"
                style={{
                  borderRadius: 0,
                  background: authorFilter === key ? 'var(--red)' : 'var(--surface)',
                  color: authorFilter === key ? 'var(--void)' : 'var(--text-muted)',
                  border: '1px solid var(--border-default)',
                }}
              >
                {a === 'All' ? 'ALL' : `@${a}`}
              </button>
            )
          })}
        </div>

        <div>
          {FACTS
            .filter(f => !authorFilter || f.author === authorFilter)
            .map(fact => <FactRow key={fact.id} {...fact} />)}
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="grid lg:grid-cols-[1fr_340px] gap-px bg-[var(--border-default)]">
        {/* LEFT COLUMN */}
        <div className="bg-[var(--void)] space-y-px">
          {/* INTEGRATIONS */}
          <section className="bg-[var(--surface)]">
            <div className="flex items-center justify-between px-5 py-3 border-b-2 border-[var(--border-default)]">
              <h2 className="section-title bracket-label">Integrations</h2>
              <button
                className="font-mono-ui text-[12px] uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--red)] flex items-center gap-1 transition-colors"
                onClick={() => navigate('/settings')}
              >
                MANAGE
                <ArrowRight size={10} strokeWidth={2} />
              </button>
            </div>
            <div className="px-5">
              {integrations.map(integration => (
                <IntegrationRow key={integration.name} {...integration} />
              ))}
            </div>
          </section>

          {/* PENDING REVIEW */}
          <section className="bg-[var(--surface)]">
            <div className="flex items-center gap-2 px-5 py-3 border-b-2 border-[var(--border-default)]">
              <AlertCircle size={13} className="text-[var(--warning)]" strokeWidth={2} />
              <h2 className="section-title bracket-label">Pending review</h2>
              <span className="font-mono-ui text-[12px] px-1.5 py-0.5 border border-[var(--warning)] text-[var(--warning)] tracking-wider">3</span>
            </div>
            <div className="px-5">
              {pendingItems.map((item, i) => (
                <div key={i} className="py-3.5 border-b border-[var(--border-subtle)] last:border-0 font-mono-ui text-[12px] text-[var(--text-secondary)] leading-relaxed px-3 bg-[var(--red-dim)]">
                  {item}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* ACTIVITY LOG */}
        <section className="bg-[var(--surface)]">
          <div className="flex items-center justify-between px-5 py-3 border-b-2 border-[var(--border-default)]">
            <h2 className="section-title bracket-label">Activity</h2>
            <button className="flex items-center gap-1 font-mono-ui text-[12px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors uppercase tracking-widest">
              <RefreshCw size={10} strokeWidth={2} />
              REFRESH
            </button>
          </div>
          <div className="px-4">
            {activities.map((activity, i) => (
              <ActivityRow key={i} {...activity} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
