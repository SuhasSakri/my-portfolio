import { ChevronDown, Download, Terminal, ArrowUpRight } from 'lucide-react'
import CoreView from './ai-core/CoreView'

export default function Hero({paused}:{paused:boolean}) {
  return <section id="home" className="relative min-h-svh flex items-center pt-24 pb-28 lg:pt-28 lg:pb-32">
    <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"/>
    <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
      <div className="lg:col-span-7 flex flex-col items-start gap-4 lg:gap-6">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full border bg-neon-cyan/5 border-neon-cyan/30 text-neon-cyan font-mono text-xs sm:text-sm">
          <Terminal size={14}/> SYSTEM.READY
        </div>
        <h1 className="text-[clamp(2rem,11vw,5.5rem)] lg:text-[clamp(4rem,6.7vw,5.6rem)] leading-[1.08] tracking-[-.045em] font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-blue via-white to-neon-purple">SUHAS A SAKRI</h1>
        <h2 className="text-[clamp(1rem,1.75vw,1.5rem)] text-slate-200 font-mono leading-relaxed">
          <span className="text-neon-cyan">&gt;</span> Aspiring Software Developer | <span className="inline-block">Full-Stack & AI<span className="animate-pulse text-neon-blue">_</span></span>
        </h2>
        <p className="max-w-lg text-slate-300 text-base sm:text-lg leading-relaxed">I am a final-year Computer Science Engineering student building web apps with React, Node.js and Python.</p>
        <div className="grid grid-cols-2 gap-2 sm:gap-4 w-full max-w-md mt-1 text-xs sm:text-base font-bold">
          <a href="#projects" className="flex gap-1 sm:gap-2 items-center justify-center min-h-12 rounded-lg bg-neon-cyan text-black hover:shadow-neon-cyan">Explore My Work <ArrowUpRight size={16}/></a>
          <a href="/Suhas_A_Sakri_Resume.pdf" download className="flex gap-2 items-center justify-center min-h-12 rounded-lg border border-neon-cyan/60 text-neon-cyan bg-neon-cyan/5 hover:bg-neon-cyan/15"><Download size={16}/> Download CV</a>
        </div>
      </div>
      <div className="lg:col-span-5 min-w-0"><CoreView paused={paused}/></div>
    </div>
    <a href="#about" aria-label="Go to About" className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden lg:grid place-items-center h-11 w-11 text-slate-400"><ChevronDown className="animate-bounce" size={26}/></a>
  </section>
}
