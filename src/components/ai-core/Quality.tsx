import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Input } from './useInteraction'

const levels = [
  { name:'low', cap:.8, particles:32, idle:30 },
  { name:'medium', cap:1, particles:72, idle:45 },
  { name:'high', cap:1.25, particles:116, idle:60 }
]

// Positive priority takes over R3F's render step. Sampling remains on its one
// existing frame loop, so intentionally skipped draws don't count as stalls.
export function Quality({active,input}: {active:boolean,input:Input}) {
  const sample = useRef({level:2, seconds:0, frames:0, warmup:1, cooldown:0, budget:0, quiet:0, x:0, y:0, scroll:0, apply:true})
  useLayoutEffect(() => {
    const s = sample.current
    s.warmup = 1
    s.seconds = s.frames = s.budget = s.quiet = 0
    s.apply = true
  },[active])
  useFrame(({gl,scene,camera,setDpr},dt) => {
    if (!active || document.hidden) return
    const s = sample.current
    const idle = input.mode === 'IDLE'
    if (s.warmup > 0 || input.mode === 'INTRO') {
      s.warmup -= Math.min(dt,.1)
      s.seconds = s.frames = 0
    } else {
      s.cooldown -= dt
      s.seconds += dt
      s.frames++
      if (s.seconds >= 4) {
        const fps = s.frames/s.seconds
        const down = fps < (s.level===2 ? 47 : 34)
        const up = fps > (s.level===0 ? 45 : 56)
        if (s.cooldown<=0 && (idle || fps<23)) {
          const next = Math.max(0,Math.min(2,s.level+(down ? -1 : up ? 1 : 0)))
          if (next !== s.level) {
            s.level = next
            s.cooldown = up ? 18 : 9
            s.apply = true
          }
        }
        s.seconds = s.frames = 0
      }
    }
    const level = levels[s.level]
    if (s.apply) {
      setDpr(Math.min(window.devicePixelRatio,level.cap))
      gl.domElement.dataset.quality = level.name
      gl.domElement.dataset.count = String(level.particles)
      s.apply = false
    }
    s.budget += dt
    const moved = s.x !== input.x || s.y !== input.y || s.scroll !== input.scroll
    s.x = input.x
    s.y = input.y
    s.scroll = input.scroll
    s.quiet = idle && !moved ? s.quiet + dt : 0
    const interval = 1/(s.quiet > 12 ? 30 : idle ? level.idle : 60)
    if (s.budget < interval-.001) return
    s.budget = Math.max(0,Math.min(interval,s.budget-interval))
    gl.render(scene,camera)
  },1)
  return null
}
