import { expect, test } from 'bun:test'
import { mudAt, mudGrip } from './road-condition'
import { loadSettings } from './settings'
test('mud has breaks and reduces grip most in rain',()=>{
  expect(mudAt(0)).toBe(0)
  expect(mudAt(24)).toBe(1)
  expect(mudGrip('broken',24,true,0)).toBeLessThan(mudGrip('broken',24,false,0))
  expect(mudGrip('fresh',24,true,0)).toBe(1)
  expect(mudGrip('broken',24,true,1)).toBe(1)
})
test('previous defaults migrate while fixed weather and explicit road choices persist',()=>{
  const load=(data:object)=>loadSettings(()=>.4,{getItem:()=>JSON.stringify(data)},()=> 'low')
  expect(load({roadWear:'worn'}).roadWear).toBe('broken')
  expect(load({changingWeather:false,roadWear:'worn',weather:'fog'})).toMatchObject({changingWeather:false,roadWear:'worn',weather:'fog'})
})
