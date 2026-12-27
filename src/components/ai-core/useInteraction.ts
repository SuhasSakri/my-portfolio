import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'

export type Mode = 'INTRO'|'IDLE'|'HOVER'|'EXPLODING'|'EXPLODED'|'REASSEMBLING'
export type Input = {
  mode: Mode, change: (mode: Mode) => void,
  x: number, y: number, mx: number, my: number, scroll: number,
  yaw: number, pitch: number, hover: boolean
}

export function useInteraction() {
  const [mode, setMode] = useState<Mode>(() => {
    try { return sessionStorage.getItem('reactor-complete') ? 'IDLE' : 'INTRO' }
    catch { return 'INTRO' }
  })
  const host = useRef<HTMLDivElement>(null)
  const drag = useRef({id:-1, x:0, y:0, yaw:0, pitch:0, moved:false})
  const [input] = useState<Input>(() => ({
    mode, x:0, y:0, mx:0, my:0, scroll:0, yaw:0, pitch:0, hover:false,
    change(next) {
      if (this.mode === next) return
      this.mode = next
      setMode(next)
      if (next !== 'HOVER' && next !== 'IDLE') drag.current.id = -1
      if (next !== 'EXPLODED') this.yaw = this.pitch = 0
    }
  }))
  const finish = useCallback(() => {
    try { sessionStorage.setItem('reactor-complete','1') } catch { /* Private browsing */ }
    input.change('IDLE')
  }, [input])

  useEffect(() => {
    const box = host.current!
    const hero = box.closest('section')!
    function move(e: globalThis.PointerEvent) {
      if (e.pointerType === 'touch') return
      const h = hero.getBoundingClientRect(), b = box.getBoundingClientRect()
      input.x = 2*(e.clientX-h.left)/h.width-1
      input.y = 2*(e.clientY-h.top)/h.height-1
      input.mx = 2*(e.clientX-b.left)/b.width-1
      input.my = 2*(e.clientY-b.top)/b.height-1
      input.hover = Math.hypot(input.mx,input.my)<.87
      if (input.mode === 'IDLE' || input.mode === 'HOVER')
        input.change(input.hover ? 'HOVER' : 'IDLE')
    }
    function leave() {
      input.x = input.y = 0
      input.hover = false
      if (input.mode === 'HOVER') input.change('IDLE')
    }
    function scroll() {
      const b = box.getBoundingClientRect()
      input.scroll = Math.min(1, Math.max(0,(70-b.top)/(b.height+70)))
      box.style.opacity = String(1-input.scroll*input.scroll)
    }
    scroll()
    hero.addEventListener('pointermove',move)
    hero.addEventListener('pointerleave',leave)
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('resize',scroll)
    return () => {
      hero.removeEventListener('pointermove',move)
      hero.removeEventListener('pointerleave',leave)
      window.removeEventListener('scroll',scroll)
      window.removeEventListener('resize',scroll)
    }
  },[input])

  function toggle() {
    if (input.mode === 'IDLE' || input.mode === 'HOVER') input.change('EXPLODING')
    else if (input.mode === 'EXPLODED') input.change('REASSEMBLING')
  }
  function down(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return
    drag.current = {id:e.pointerId,x:e.clientX,y:e.clientY,yaw:input.yaw,pitch:input.pitch,moved:false}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function rotate(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const dx = e.clientX-d.x, dy = e.clientY-d.y
    if (Math.hypot(dx,dy)>6) d.moved = true
    if (!d.moved || input.mode !== 'EXPLODED') return
    input.yaw = d.yaw + dx*.009
    input.pitch = Math.max(-1.25,Math.min(1.25,d.pitch+dy*.008))
  }
  return { host, input, mode, finish, toggle, surface: {
    onPointerDown: down, onPointerMove: rotate,
    onPointerCancel: () => { drag.current.id = -1 },
    onPointerUp(e: PointerEvent<HTMLButtonElement>) {
      if (drag.current.id === e.pointerId && !drag.current.moved) toggle()
      drag.current.id = -1
    }
  }}
}
