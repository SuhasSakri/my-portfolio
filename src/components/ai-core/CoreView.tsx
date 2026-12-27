import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'

import { useInteraction } from './useInteraction'

const Reactor = lazy(() => import('./Reactor'))

function Poster() {
  return <img src="/reactor.webp" alt="" className="absolute inset-0 w-full" />
}

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <Poster /> : this.props.children }
}

export default function CoreView({paused}:{paused:boolean}) {
  const {host,mode,input,finish,toggle,surface} = useInteraction()
  const playing = mode === 'INTRO'
  const open = mode === 'EXPLODED'
  const busy = mode === 'EXPLODING' || mode === 'REASSEMBLING'
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (reduced) return
    let onScreen = false
    let started = false
    const update = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      if (!started && entry.intersectionRatio >= .4) {
        started = true
        const probe = document.createElement('canvas').getContext('webgl2')
        if (!probe) {
          setFailed(true)
          return
        }
        probe.getExtension('WEBGL_lose_context')?.loseContext()
        setLoaded(true)
      }
      onScreen = started && entry.isIntersecting
      update()
    }, { threshold: [0, .4] })
    observer.observe(host.current!)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [reduced,host])

  return (
    <div ref={host} data-frozen={paused} className="relative pointer-events-none mx-auto aspect-square w-full max-w-[410px] lg:max-w-[540px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_44%,#08f7fe22,transparent_52%),radial-gradient(ellipse_at_65%_64%,#b026ff22,transparent_47%)]" />
      {paused && !reduced && !failed && <Poster />}
      <Boundary>
        <Suspense fallback={playing ? null : <Poster />}>
          {loaded && !failed && !reduced
            ? <Reactor input={input} playing={playing} finish={finish} active={visible && !paused} onFail={() => setFailed(true)} />
            : failed || reduced || !playing ? <Poster /> : null}
        </Suspense>
        {loaded && !failed && !reduced && !paused &&
          <>
            {!playing && <button type="button" {...surface} disabled={busy}
              aria-label={open ? 'Reassemble reactor' : 'Explore reactor'}
              aria-pressed={open} onClick={e => { if (e.detail === 0) toggle() }}
              onKeyDown={e => {
                if (!open || !e.key.startsWith('Arrow')) return
                e.preventDefault()
                input.yaw += e.key==='ArrowLeft' ? -.2 : e.key==='ArrowRight' ? .2 : 0
                input.pitch = Math.max(-1.25,Math.min(1.25,input.pitch+(e.key==='ArrowUp' ? -.2 : e.key==='ArrowDown' ? .2 : 0)))
              }}
              className={`absolute inset-[6%] rounded-full pointer-events-auto touch-pan-y select-none focus-visible:outline-neon-cyan ${open ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`} />}
            <div className="reactor-controls absolute top-full inset-x-0 flex flex-wrap items-center justify-center gap-x-4 text-[13px] sm:text-sm font-medium text-slate-300 pointer-events-auto">
              {!playing && <button disabled={busy} onClick={toggle} className="py-2 text-neon-cyan">
                {busy ? (mode === 'EXPLODING' ? 'Separating...' : 'Assembling...') : <>
                  <span className="mouse-hint">{open ? 'Drag to rotate \u00b7 Click to assemble' : 'Click to explore'}</span>
                  <span className="tap-hint">{open ? 'Drag to rotate \u00b7 Tap to assemble' : 'Tap to explore'}</span>
                </>}
              </button>}
              {open && <button className="py-2 hover:text-white" onClick={() => { input.yaw = input.pitch = 0 }}>Reset orientation</button>}
              <button type="button" onClick={playing ? finish : () => input.change('INTRO')} className="py-2 hover:text-neon-cyan">
                {playing ? 'Skip Intro' : 'Replay Animation'}
              </button>
            </div>
          </>}
      </Boundary>
    </div>
  )
}
