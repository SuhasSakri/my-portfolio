import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import { extend, type BufferGeometryNode, useFrame } from '@react-three/fiber'
import { Group, MeshBasicMaterial, MeshStandardMaterial, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Color } from 'three'
import { ExtrudeGeometry, Shape } from 'three'

import { ease, settle, useAssembly } from './useAssembly'

const white = new Color(1,1,1)
const tau = Math.PI * 2
const finishes = {
  titanium: ['#788698', .32],
  silver: ['#c2d1e0', .2],
  graphite: ['#303945', .43],
  black: ['#0e121a', .56],
  cyan: ['#08f7fe', 0],
  violet: ['#b026ff', 0],
} as const

function createFinishes() {
  return Object.fromEntries(Object.entries(finishes).map(([key,[color,roughness]]) => [
    key, roughness ? new MeshStandardMaterial({color, metalness:.86, roughness})
      : new MeshBasicMaterial({color, toneMapped:false})
  ]))
}
const Materials = createContext<ReturnType<typeof createFinishes> | null>(null)

// Bend a chamfered billet along a circular rail, preserving its end bevels.
class RailGeometry extends ExtrudeGeometry {
  constructor(radius: number, length: number, width: number, depth: number) {

    const bevel = Math.min(width * .15, depth * .19, .023)
    const x = length/2 - bevel, y = width/2 - bevel
    const steps = Math.ceil(length/.14)
    const shape = new Shape()
    shape.moveTo(-x,-y)
    for(let i=1;i<=steps;i++) shape.lineTo(-x+2*x*i/steps,-y)
    for(let i=0;i<=steps;i++) shape.lineTo(x-2*x*i/steps,y)
    shape.closePath()
    super(shape, {depth:depth-2*bevel, bevelSegments:1, bevelThickness:bevel, bevelSize:bevel})
    this.translate(0,0,bevel-depth/2)
    const { position, normal } = this.attributes
    for (let i = 0; i < position.count; i++) {
      const a = position.getX(i) / radius
      const r = radius + position.getY(i)
      const c = Math.cos(a), s = Math.sin(a)
      position.setXY(i, r * s, r * c)
      const x = normal.getX(i), y = normal.getY(i)
      normal.setXY(i, c*x + s*y, c*y - s*x)
    }
  }
}

type RailProps = {
  count: number
  radius: number
  size: [number, number, number]
  finish: keyof typeof finishes
  z?: number
  offset?: number
}

function Rail({ count, radius, size, finish, z = 0, offset = 0 }: RailProps) {
  const mesh = useRef<InstancedMesh>(null!)
  const clock = useAssembly()
  const [,roughness] = finishes[finish]
  const materials = useContext(Materials)!
  const armor = radius >= 1.6
  const inner = radius < .85
  const end = armor ? 2.2 : inner ? 1 : 1.6
  const parts = useMemo(() => Array.from({length: count}, (_, i) => {
    const a = i*tau/count + offset
    const sector = Math.round(a*12/tau)%12
    const seed = armor ? sector : i
    const stagger = armor ? sector/11 : (seed*7%13)/12
    const start = armor ? 1.6+.27*stagger : inner ? .4+.23*stagger : 1+(radius-.85)*.25
    const duration = armor ? .33 : inner ? .37 : .41
    const angle = armor ? sector*tau/12 : a
    const pivot = new Vector3(-Math.sin(angle), Math.cos(angle), 0)
      .multiplyScalar(armor ? 1.76 : radius)
    const axis = new Vector3(Math.cos(angle),Math.sin(angle),.36).normalize()
    const turn = new Quaternion().setFromAxisAngle(axis, (.55+.55*Math.sin(seed*3.4))*(seed%2 ? -1 : 1))
    const rest = new Quaternion().setFromAxisAngle(new Vector3(0,0,1),a)
    return { start, duration, pivot, turn, rest, angle, seed }
  }), [count,offset,radius,armor,inner])
  const work = useMemo(() => ({
    matrix: new Matrix4(), q: new Quaternion(), twist: new Quaternion(),
    axis: new Vector3(0,0,1), point: new Vector3(), unit: new Vector3(1,1,1),
    tint: new Color(), last: -1, glow: -1
  }), [])
  useFrame(() => {
    const t = clock.time
    const gap = clock.spread*(armor ? .82 : inner ? .12 : .13) + (armor ? clock.hover*.065 : 0)
    const glow = roughness ? 0 : clock.hover
    if (t >= end && Math.abs(work.last-gap)<.0001 && Math.abs(work.glow-glow)<.0001) return
    work.last = t >= end ? gap : -1
    work.glow = glow
    const {matrix,q,twist,axis,point,unit,tint} = work
    for (let i=0; i<count; i++) {
      const {start,duration,pivot,turn,rest,angle,seed} = parts[i]
      const u = settle(t,start,start+duration)
      const spread = (1-u)*(armor ? .59 : inner ? 1.25+.45*Math.cos(seed) : .63)
      const arc = (1-u)*(armor ? .22 : .73)
      q.identity().slerp(turn,1-u)
      twist.setFromAxisAngle(axis,arc)
      q.premultiply(twist)
      // Rotate the plate and all its inserts around the same local hinge.
      point.copy(pivot).negate()
      point.z += z
      point.applyQuaternion(q)
      const r = pivot.length()+spread+gap
      point.x -= r*Math.sin(angle+arc)
      point.y += r*Math.cos(angle+arc)
      point.z += (armor ? clock.spread*.57*Math.sin(seed*2.5) : 0) + (1-u)*(.58*Math.cos(seed*2.7)-.28)
      matrix.compose(point,q.multiply(rest),unit)
      mesh.current.setMatrixAt(i,matrix)
      if (!roughness) mesh.current.setColorAt(i,tint.copy(white).multiplyScalar(ease(t,start+duration*.65,start+duration)*(1+glow*.65)))
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} material={materials[finish]} args={[undefined, undefined, count]} frustumCulled={false}>
      <railGeometry args={[radius, ...size]} />

    </instancedMesh>
  )
}


extend({ RailGeometry })
declare module '@react-three/fiber' {
  interface ThreeElements {
    railGeometry: BufferGeometryNode<RailGeometry, typeof RailGeometry>
  }
}

type Attitude = [number, number, number]

export function Gyro({ radius: r, tilt, speed, width: w, count }: {
  radius: number, tilt: Attitude, speed: number, width: number, count: number
}) {
  const rotor = useRef<Group>(null!)
  const clock = useAssembly()
  const cradle = useRef<Group>(null!)
  const [x,y,z] = tilt
  const target = useMemo(() => new Quaternion().setFromEuler(new Euler(x,y,z)), [x,y,z])
  const inspection = useMemo(() => new Quaternion().setFromEuler(new Euler(.6*x,.52*y,z)),[x,y,z])
  const launch = useMemo(() => new Quaternion().setFromEuler(new Euler(speed*1.6,r-1.2,speed*11)), [speed,r])
  useFrame(() => {
    const start = 1+(r-.94)*.32
    const k = 1-settle(clock.time,start,start+.43)
    cradle.current.quaternion.identity().slerp(target,1-k).slerp(inspection,clock.spread)
    rotor.current.rotation.set(0,0,clock.spin*speed)
    rotor.current.quaternion.slerp(launch,k)
    rotor.current.position.z = k*speed*4 + clock.spread*(r<1 ? .68 : r<1.3 ? -.97 : .98)
  })
  const pitch = tau * r / count
  return (
    <group ref={cradle}>
      <group ref={rotor}>
        <Rail count={count} radius={r} size={[pitch*.98,w,.14]} finish="graphite" />
        <Rail count={count} radius={r} size={[pitch*.91,w*.94,.04]} z={.08} finish="silver" />
        <Rail count={count} radius={r} size={[pitch*.83,w*.74,.04]} z={.098} finish="black" />
        <Rail count={count} radius={r} size={[pitch*.52,.019,.012]} z={.12} finish="cyan" />
        <Rail count={count*3} radius={r+w*.51} size={[.046,.025,.15]} finish="titanium" />
        <Rail count={count} radius={r-w*.52} size={[pitch*.8,.016,.044]} finish="cyan" />
      </group>
    </group>
  )
}

export function Mechanism() {
  const materials = useMemo(createFinishes,[])
  useEffect(() => () => {
    for (const material of Object.values(materials)) material.dispose()
  },[materials])
  const drive = useRef<Group>(null!)
  const clock = useAssembly()
  useFrame(() => { drive.current.rotation.z = .06 * Math.sin(clock.idle*.7) })
  return (
    <Materials.Provider value={materials}>
      <group ref={drive}>
        <Rail count={32} radius={.64} size={[.091,.29,.22]} finish="graphite" />
        <Rail count={16} radius={.65} size={[.096,.24,.12]} z={.14} finish="silver" />
        <Rail count={16} radius={.65} size={[.029,.19,.02]} z={.205} finish="cyan" />
        <Rail count={12} radius={.5} size={[.242,.06,.095]} z={.24} finish="titanium" />
        <Rail count={48} radius={.55} size={[.036,.042,.03]} z={.25} finish="cyan" />
        <Rail count={24} radius={.79} size={[.186,.047,.2]} finish="silver" />
      </group>
      <Gyro radius={.94} tilt={[.52,-.38,.2]} speed={.13} width={.105} count={14} />
      <Gyro radius={1.2} tilt={[-.75,-.35,.1]} speed={-.095} width={.15} count={11} />
      <Gyro radius={1.46} tilt={[.21,.92,.4]} speed={.068} width={.19} count={9} />
      <group rotation={[-.46,.19,.24]}>
        <Rail count={12} radius={1.71} size={[.84,.14,.43]} finish="black" />
        <Rail count={12} radius={1.64} size={[.72,.028,.092]} finish="cyan" />
        <Rail count={12} radius={1.75} size={[.78,.24,.51]} finish="silver" />
        <Rail count={12} radius={1.78} size={[.74,.245,.55]} finish="graphite" />
        <Rail count={12} radius={1.78} size={[.69,.195,.053]} z={.273} finish="titanium" />
        <Rail count={12} radius={1.78} size={[.51,.107,.025]} z={.299} finish="black" />
        <Rail count={6} radius={1.78} size={[.33,.028,.01]} z={.314} finish="cyan" />
        <Rail count={6} radius={1.78} size={[.22,.023,.01]} offset={Math.PI/6} z={.314} finish="violet" />
        <Rail count={12} radius={1.78} size={[.05,.05,.028]} z={.301} offset={.17} finish="silver" />
        <Rail count={6} radius={1.91} size={[.52,.064,.34]} offset={.06} finish="titanium" />
        <Rail count={24} radius={1.6} size={[.34,.055,.23]} finish="graphite" />
        <Rail count={12} radius={1.6} size={[.18,.024,.04]} z={.115} finish="silver" />
        <Rail count={6} radius={1.76} size={[.145,.29,.62]} offset={.24} finish="graphite" />
        <Rail count={6} radius={1.76} size={[.074,.18,.028]} offset={.24} z={.316} finish="silver" />
        <Rail count={36} radius={1.91} size={[.041,.034,.19]} finish="silver" />
      </group>
    </Materials.Provider>
  )
}
