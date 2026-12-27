import { useRef, useState } from 'react'
import { Download, Menu, Pause, Play, X } from 'lucide-react'

export default function Navbar({ paused, toggle }: {paused:boolean, toggle:()=>void}) {
  const [open,setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return <nav aria-label="Main" className="fixed inset-x-0 top-0 z-50 bg-[#090b10]/95 border-b border-white/10"
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false)}}
    onKeyDown={e=>{if(e.key==='Escape' && open) close()}}>
    <div className="mx-auto max-w-7xl px-5 sm:px-6 flex items-center gap-2 h-16">
      <a href="#home" onClick={()=>setOpen(false)} className="mr-auto text-xl font-bold font-mono text-white text-glow-blue py-3">&lt;Dev /&gt;</a>
      <button className="lg:order-last grid place-items-center w-11 h-11 text-slate-300 hover:text-neon-cyan"
        aria-label={paused?'Resume motion':'Pause motion'} title={paused?'Resume motion':'Pause motion'} onClick={toggle}>
        {paused ? <Play size={18}/> : <Pause size={18}/>}
      </button>
      <button ref={trigger} aria-expanded={open} aria-controls="sections" aria-label={open?'Close menu':'Open menu'}
        className="lg:hidden grid place-items-center w-11 h-11 text-white" onClick={()=>setOpen(!open)}>
        {open ? <X/> : <Menu/>}
      </button>
      <div id="sections" className={`${open?'flex':'hidden'} absolute inset-x-0 top-full max-h-[80dvh] overflow-auto flex-col bg-[#0b0e15] border-b border-neon-cyan/25 px-5 pb-4 lg:static lg:flex lg:flex-row lg:items-center lg:gap-5 xl:gap-8 lg:p-0 lg:bg-transparent lg:border-0`}>
        {['About','Skills','Experience','Projects','Resume','Contact'].map(item=>
          <a key={item} href={'#'+item.toLowerCase()} onClick={()=>setOpen(false)}
            className="flex items-center min-h-11 text-sm font-medium uppercase tracking-widest hover:text-neon-cyan">{item}</a>)}
        <a href="/Suhas_A_Sakri_Resume.pdf" download className="flex items-center justify-center gap-2 px-4 min-h-11 rounded-lg border border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan text-sm font-mono"><Download size={16}/> Download CV</a>
      </div>
    </div>
  </nav>
}
