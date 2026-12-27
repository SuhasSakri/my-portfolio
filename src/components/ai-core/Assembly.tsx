import { useLayoutEffect, useMemo, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clock, ease, initial, settle } from './useAssembly'

import { MathUtils } from 'three'
import type { Input } from './useInteraction'

// All consumers sample the same visible time before rendering each frame.
export function Assembly({input, active, playing, finish, children}: {
  input: Input, active: boolean, playing: boolean, finish: () => void, children: ReactNode
}) {
  const clock = useMemo(() => ({...initial, time: playing ? 0 : 3, resume: true}), [playing])
  useLayoutEffect(() => { clock.resume = true }, [active, clock])
  useFrame(({camera}, delta) => {
    if (!active) return
    const dt = clock.resume ? 0 : delta
    clock.resume = false
    if (clock.time < 3) {
      clock.time = Math.min(3,clock.time + dt)
      if (clock.time === 3) finish()
    } else {
      clock.idle += dt
    }
    const t = clock.time
    const mode = input.mode
    const free = mode === 'HOVER' || mode === 'IDLE'
    if (mode === 'EXPLODING' || mode === 'REASSEMBLING') {
      clock.elapsed = Math.min(1.2,clock.elapsed+dt)
      const u = settle(clock.elapsed,0,1.2)
      clock.spread = mode === 'EXPLODING' ? u : 1-u
      if (clock.elapsed === 1.2) {
        input.change(mode === 'EXPLODING' ? 'EXPLODED' : 'IDLE')
        clock.elapsed = 0
      }
    }
    const damp = MathUtils.damp
    clock.hover = damp(clock.hover,free && input.hover ? 1 : 0,6,dt)
    clock.spin += dt*(1+2*clock.hover)*(playing ? 0 : 1)
    clock.px = damp(clock.px,free ? input.x : 0,5,dt)
    clock.py = damp(clock.py,free ? input.y : 0,5,dt)
    clock.mx = input.mx
    clock.my = input.my
    clock.scroll = damp(clock.scroll,input.scroll,10,dt)
    clock.yaw = damp(clock.yaw,input.yaw,10,dt)
    clock.pitch = damp(clock.pitch,input.pitch,10,dt)
    clock.wave = mode === 'EXPLODING' ? ease(clock.elapsed,0,.62) : ease(t,2.2,2.72)
    clock.pulse = Math.sin(Math.PI*clock.wave)*(mode === 'EXPLODING' ? .62 : 1)
    const orbit = -.29 + .58*ease(t,0,1.75) - .29*ease(t,1.75,3) + clock.px*.045
    const lift = clock.py*.028 + .14*(1-ease(t,0,1.6)) - .075*ease(t,1,2)*(1-ease(t,2,3))
    const distance = 8 + 3.15*clock.spread + clock.scroll*1.4 + 2.65*(1-ease(t,1.65,3)) - .55*ease(t,0,1)*(1-ease(t,1,1.65))
    camera.position.setFromSphericalCoords(distance,Math.PI/2-lift,orbit)
    camera.lookAt(0,0,0)
  }, -2)
  return <Clock.Provider value={clock}>{children}</Clock.Provider>
}
