// src/lib/config.ts
// Canonical types used everywhere
export type Brewer = 'V60' | 'AeroPress'
export type Grinder = 'C40' | 'JX' | 'Ode'
export type Profile = 'balanced' | 'bold'

export type Plan = {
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

export const GRINDER_BASELINES: Record<Grinder, {
  stepLabel: string
  stepSize: number
  v60Clicks: number
  v60IcedClicks: number
  apClicks: number
}> = {
  C40: { stepLabel: 'clicks', stepSize: 1,  v60Clicks: 28, v60IcedClicks: 30, apClicks: 24 },
  JX:  { stepLabel: 'clicks', stepSize: 1,  v60Clicks: 60, v60IcedClicks: 62, apClicks: 58 },
  Ode: { stepLabel: 'steps',  stepSize: 1,  v60Clicks: 5,  v60IcedClicks: 6,  apClicks: 4  },
}

// Small helper so Sessions/Recipes can show "minutes" nicely
export function minutesFromSchedule(schedule: Array<{t:number}>){
  if(!schedule?.length) return undefined
  return schedule[schedule.length-1]?.t ?? 0
}

export function buildTemplates(grinder: Grinder) {
  const baseline = GRINDER_BASELINES[grinder]

  return {
    v60Hot: [
      {
        name: 'Balanced',
        brewer: 'V60' as const,
        iced: false,
        dose_g: 20,
        water_g: 300,
        temp_c: 93,
        grinder,
        grinder_setting: `${baseline.v60Clicks} ${baseline.stepLabel}`,
        ratio: '1:15',
        schedule: [
          { t: 0, g: 60, phase: 'bloom' },
          { t: 45, g: 120, phase: 'main' },
          { t: 75, g: 120, phase: 'final' },
          { t: 150, phase: 'done' }
        ],
        tip: 'Classic pour-over technique'
      }
    ],
    v60Iced: [
      {
        name: 'Iced',
        brewer: 'V60' as const,
        iced: true,
        dose_g: 25,
        water_g: 225,
        ice_g: 100,
        temp_c: 95,
        grinder,
        grinder_setting: `${baseline.v60IcedClicks} ${baseline.stepLabel}`,
        ratio: '1:13',
        schedule: [
          { t: 0, g: 75, phase: 'bloom' },
          { t: 45, g: 75, phase: 'main' },
          { t: 75, g: 75, phase: 'final' },
          { t: 120, phase: 'done' }
        ],
        tip: 'Brew over ice for refreshing results'
      }
    ],
    apHot: [
      {
        name: 'Standard',
        brewer: 'AeroPress' as const,
        iced: false,
        dose_g: 17,
        water_g: 220,
        temp_c: 92,
        grinder,
        grinder_setting: `${baseline.apClicks} ${baseline.stepLabel}`,
        ratio: '1:13',
        schedule: [
          { t: 0, g: 220, phase: 'add water' },
          { t: 10, phase: 'stir' },
          { t: 60, phase: 'plunge' },
          { t: 90, phase: 'done' }
        ],
        tip: 'Inverted method recommended'
      }
    ],
    apIced: [
      {
        name: 'Iced',
        brewer: 'AeroPress' as const,
        iced: true,
        dose_g: 20,
        water_g: 180,
        ice_g: 80,
        temp_c: 94,
        grinder,
        grinder_setting: `${baseline.apClicks} ${baseline.stepLabel}`,
        ratio: '1:13',
        schedule: [
          { t: 0, g: 180, phase: 'add water' },
          { t: 10, phase: 'stir' },
          { t: 60, phase: 'plunge over ice' },
          { t: 90, phase: 'done' }
        ],
        tip: 'Plunge directly over ice'
      }
    ]
  }
}