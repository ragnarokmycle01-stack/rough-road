import { atmosphereProfile, mixProfiles } from './atmosphere'
import { cloudShadeLevel } from './cloud-shade'
import { farMurk, farThin, farVeil } from './ground'
import { snowCover } from './snow'
import type { Settings } from './world'

export const weatherSeconds = 8

function target(settings: Settings, clock: number) {
  const sky = atmosphereProfile(settings, clock)
  const weather = settings.weather
  return {
    ...sky,
    flakes: Number(sky.snow),
    frost: snowCover(settings),
    cloudShadow: cloudShadeLevel(weather, sky),
    fieldVeil: farVeil[weather],
    fieldThin: farThin[weather],
    fieldMurk: farMurk[weather],
  }
}

type Sky = ReturnType<typeof target>

export class LiveWeather {
  private start: Sky | null = null
  private shown: Sky | null = null
  private elapsed = 0

  get active() {
    return this.start !== null
  }

  begin() {
    this.start = this.shown
    this.elapsed = 0
  }

  finish() {
    this.start = null
  }

  advance(seconds: number) {
    this.elapsed += seconds
    if (this.elapsed >= weatherSeconds) this.finish()
  }

  sample(settings: Settings, clock: number) {
    const end = target(settings, clock)
    if (!this.start) return (this.shown = end)
    const blended = mixProfiles(this.start, end, this.elapsed / weatherSeconds)
    blended.wet = blended.gloom > 0
    blended.snow = blended.flakes > 0
    return (this.shown = blended)
  }
}
