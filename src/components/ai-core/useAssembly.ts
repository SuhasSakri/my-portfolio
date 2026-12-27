import { createContext, useContext } from 'react'
import { MathUtils } from 'three'

export const ease = MathUtils.smoothstep
export function settle(t: number, start: number, end: number) {
  const lock = start + (end-start)*.81
  return 1.022*ease(t,start,lock) - .022*ease(t,lock,end)
}

export const initial = {
  time:3, idle:0, pulse:0, wave:1, hover:0, spin:0, spread:0, elapsed:0,
  yaw:0, pitch:0, px:0, py:0, mx:0, my:0, scroll:0
}
export const Clock = createContext(initial)

export function useAssembly() { return useContext(Clock) }
