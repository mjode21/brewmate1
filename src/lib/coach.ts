// src/lib/coach.ts
// Import only VALUES from config (no type imports to avoid white screens if exports drift)
import { GRINDER_BASELINES, buildTemplates, minutesFromSchedule, type Brewer as ConfigBrewer, type Grinder as ConfigGrinder } from './config'

// Local type aliases (structurally identical to your app's types)
type Brewer = ConfigBrewer
type Grinder = ConfigGrinder
type Plan = {
  name: string
  brewer: Brewer
  iced: boolean
  dose_g: number
  water_g: number
  temp_c: number
  grinder: Grinder
  grinder_setting: string
  ratio?: string
  schedule: Array<{ t: number; g?: number; phase: string }>
  ice_g?: number
  tip: string
  estimated_time_s?: number
}

// Feedback union (matches store.tsx)
type Feedback = 'balanced' | 'sour' | 'bitter' | 'weak' | 'strong'

type BeanMeta = {
  process?: string | undefined // e.g., Washed / Natural / Honey / Anaerobic
  roast?: string | undefined   // e.g., Light / Medium / Dark
}

export function buildPlanOptions(opts: {
  iced: boolean
  brewer: Brewer
  grinder: Grinder
  beanMeta?: BeanMeta
  lastFeedback?: Feedback
}): Plan[] {
  const { iced, brewer, grinder, beanMeta, lastFeedback } = opts
  const tpls = buildTemplates(grinder)

  let base: Plan[]
  if (brewer === 'V60' && !iced) base = tpls.v60Hot
  else if (brewer === 'V60' && iced) base = tpls.v60Iced
  else if (brewer === 'AeroPress' && !iced) base = tpls.apHot
  else base = tpls.apIced

  // process/roast awareness (light nudge)
  const processNudge = (p: Plan): Plan => {
    let temp = p.temp_c
    let tip = p.tip || ''
    if (beanMeta?.process?.toLowerCase().includes('natural')) {
      // Naturals: slightly cooler
      temp = Math.max(88, temp - 1)
      tip += (tip ? ' ' : '') + '• Natural: slightly cooler.'
    }
    if (beanMeta?.process?.toLowerCase().includes('washed')) {
      // leave as-is (clarity-friendly)
    }
    if ((beanMeta?.roast || '').toLowerCase().includes('light')) {
      temp = Math.min(98, temp + 1)
      tip += (tip ? ' ' : '') + '• Light roast: a bit hotter.'
    }
    if ((beanMeta?.roast || '').toLowerCase().includes('dark')) {
      temp = Math.max(86, temp - 2)
      tip += (tip ? ' ' : '') + '• Dark roast: cooler to avoid bitterness.'
    }
    return { ...p, temp_c: temp, tip: tip.trim() }
  }

  // Smart Coach nudge from last feedback (optional)
  const smartify = (p: Plan): Plan => {
    if (!lastFeedback || lastFeedback === 'balanced') return p
    return nudgeFromFeedback(p, lastFeedback)
  }

  // add estimated_time_s & apply nudges
  return base.map((p0) => {
    const p1 = processNudge(p0)
    const p2 = smartify(p1)
    const est = minutesFromSchedule(p2.schedule) ?? 0
    return { ...p2, estimated_time_s: est }
  })
}

/** Nudge rules based on sensory feedback */
function nudgeFromFeedback(plan: Plan, fb: Feedback): Plan {
  let p = { ...plan }

  // Grinder text looks like "60 clicks" / "5 steps" / "6.5 grid"
  const parseGrinderSetting = (str: string): { value: number | null; unit: string } => {
    const m = String(str).match(/^ *([0-9]+(?:\.[0-9]+)?)\s*([a-zA-Z]+)?/)
    if (!m) return { value: null, unit: '' }
    return { value: parseFloat(m[1]), unit: (m[2] || '').trim() }
  }

  const formatGrinderSetting = (base: string, grinder: Grinder, deltaUnits: number) => {
    const { value, unit } = parseGrinderSetting(base)
    if (value == null) return base
    const step = GRINDER_BASELINES[grinder].stepSize || 1
    const next = value + deltaUnits * step
    return `${round1(next)} ${unit || GRINDER_BASELINES[grinder].stepLabel}`
  }

  const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

  switch (fb) {
    case 'sour': {
      // finer, hotter
      p.grinder_setting = formatGrinderSetting(p.grinder_setting, p.grinder, -2)
      p.temp_c = clamp(p.temp_c + 2, 86, 98)
      p.tip = appendTip(p.tip, 'Smart: was sour → finer & hotter.')
      break
    }
    case 'bitter': {
      // coarser, cooler
      p.grinder_setting = formatGrinderSetting(p.grinder_setting, p.grinder, +2)
      p.temp_c = clamp(p.temp_c - 2, 86, 98)
      p.tip = appendTip(p.tip, 'Smart: was bitter → coarser & cooler.')
      break
    }
    case 'weak': {
      // stronger cup
      p.dose_g = p.dose_g + 1
      p.tip = appendTip(p.tip, 'Smart: was weak → +1g dose.')
      break
    }
    case 'strong': {
      // lighter cup
      p.dose_g = Math.max(1, p.dose_g - 1)
      p.tip = appendTip(p.tip, 'Smart: was strong → -1g dose.')
      break
    }
  }

  return { ...p, name: `Smart — ${plan.name}` }
}

function appendTip(base: string, extra: string) {
  return (base || '').trim().length ? `${base} • ${extra}` : extra
}

function round1(n: number) {
  return Math.round(n * 10) / 10
}