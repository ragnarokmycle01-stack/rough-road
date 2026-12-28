import { expect, test } from 'bun:test'
import { LiveWeather, weatherSeconds } from './live-weather'
import { defaults, type Weather } from './world'

test('every forecast blends from the displayed frame and finishes at the target', () => {
  const blend = new LiveWeather()
  let previous = blend.sample(defaults, 0)
  for (const weather of ['overcast','rain','storm','rain','overcast','fog','clear'] as Weather[]) {
    const next = { ...defaults, weather }
    const end = new LiveWeather().sample(next, 0)
    blend.begin()
    expect(blend.sample(next,0)).toEqual(previous)
    blend.advance(weatherSeconds/2)
    const mid = blend.sample(next,0)
    for (const key of ['fill','fog','clouds','gloom','downpour','cloudShadow','fieldMurk'] as const)
      expect(mid[key]).toBeCloseTo((previous[key]+end[key])/2, 6)
    blend.advance(weatherSeconds/2)
    expect(blend.active).toBe(false)
    previous = blend.sample(next,0)
    expect(previous).toEqual(end)
  }
})

test('rapid weather changes pick up from the last rendered sky', () => {
  const blend = new LiveWeather()
  blend.sample(defaults,0)
  blend.begin()
  blend.advance(3)
  const partial = blend.sample({...defaults,weather:'storm'},3)
  expect(partial.gloom).toBeGreaterThan(0)
  expect(partial.gloom).toBeLessThan(1)
  blend.begin()
  expect(blend.sample({...defaults,weather:'fog'},3)).toEqual(partial)
})
