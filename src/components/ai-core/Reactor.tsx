import { useMemo, useEffect, useLayoutEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ACESFilmicToneMapping, Mesh, Light, Group, InstancedMesh, Object3D, PMREMGenerator, ShaderMaterial } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Quality } from './Quality'
import { Field } from './Field'
import { Mechanism } from './Mechanism'

import { Assembly } from './Assembly'
import { ease, useAssembly } from './useAssembly'

import type { Input } from './useInteraction'

function Studio({ onFail }: { onFail: () => void }) {
  const { gl, scene } = useThree()
  const clock = useAssembly()
  const lights = useRef<Group>(null!)
  useFrame(() => {
    const t = clock.time
    const power = .045+.955*ease(t,.2,1.75)
    scene.environmentIntensity = .55*power
    const [ambient,key,rim,fill,core] = lights.current.children as Light[]
    ambient.intensity = .18*power
    key.intensity = 2.25*power + clock.hover*.45
    rim.intensity = 8*ease(t,1.1,2.2)
    fill.intensity = 3*power
    core.intensity = 3*ease(t,0,.95)+clock.pulse*3
  })
  useLayoutEffect(() => {
    const room = new RoomEnvironment()
    const generator = new PMREMGenerator(gl)
    const target = generator.fromScene(room, .04, .1, 100)
    scene.environment = target.texture
    scene.environmentIntensity = .55
    room.dispose()
    generator.dispose()
    return () => {
      scene.environment = null
      target.dispose()
    }
  }, [gl, scene])
  useEffect(() => {
    gl.domElement.addEventListener('webglcontextlost', onFail)
    return () => gl.domElement.removeEventListener('webglcontextlost', onFail)
  }, [gl, onFail])
  return <group ref={lights}>
    <ambientLight intensity={.18} />
    <directionalLight position={[-3, 5, 4]} intensity={2.1} />
    <directionalLight position={[4, -2, -2]} color="#b026ff" intensity={8} />
    <pointLight position={[-1.7, .9, 1.5]} color="#08f7fe" intensity={3} />
    <pointLight color="#08f7fe" intensity={3} distance={2.3} />
  </group>
}

function Nucleus() {
  const plasma = useRef<ShaderMaterial>(null!)
  const clock = useAssembly()
  const chamber = useRef<Group>(null!)
  useFrame(() => {
    const t = clock.time
    chamber.current.scale.setScalar(.065+.935*ease(t,0,.8)+clock.pulse*.055)
    plasma.current.uniforms.time.value = t + clock.idle
    plasma.current.uniforms.power.value = .66+.34*ease(t,0,.85)+clock.pulse*.46+clock.hover*.23
  })
  return <group ref={chamber}>
    <mesh>
      <sphereGeometry args={[.415, 48, 32]} />
      <shaderMaterial ref={plasma} uniforms={{time:{value:0},power:{value:0}}}
        vertexShader={`
          varying vec3 p;
          void main(){
            p = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
          }`}
        fragmentShader={`
          varying vec3 p;
          uniform float time, power;
          void main(){
            vec3 n = normalize(p);
            float edge = pow(1.-abs(n.z), 2.);
            float waves = sin(9.*n.x + time + 3.*sin(n.y*6.-time*.5))
                        + cos(11.*n.y + sin(n.z*9.+time));
            float arcs = pow(abs(cos(waves*3.+n.z*7.)), 14.);
            float heart = pow(max(n.z,0.), 9.)*(.83+.14*sin(time*2.));
            vec3 c = mix(vec3(.005,.12,.35),vec3(.03,.97,1.), arcs*.62+heart+edge);
            gl_FragColor = vec4((c+vec3(heart*heart))*power,1.);
          }`} />
    </mesh>
    <mesh>
      <sphereGeometry args={[.47, 40, 24]} />
      <meshStandardMaterial transparent opacity={.22} color="#08f7fe" roughness={.12} depthWrite={false} />
    </mesh>
  </group>
}

function Debris({ lights = false }: { lights?: boolean }) {
  const mesh = useRef<InstancedMesh>(null!)
  const count = lights ? 9 : 14
  const clock = useAssembly()
  const pose = useMemo(() => new Object3D(), [])
  const done = useRef(false)
  useFrame(() => {
    const t = clock.time
    if (done.current && t>=2.6) return
    done.current = t>=2.6
    const pull = ease(t,.4,1)*(1-ease(t,1,1.75))
    for (let i = 0; i < count; i++) {
      const a = i * 2.4 + (1-ease(t,.4,1.75))*.75 + (lights ? .6 : 0)
      const r = 2.04 + i%4 * .063 + .45*(1-ease(t,.4,1)) - pull*(lights ? .66 : 1.36) + .24*clock.pulse
      pose.position.set(Math.sin(a)*r, Math.cos(a)*r, Math.sin(i)*.4)
      pose.rotation.set(a, i, i*.4)
      if (lights) pose.scale.setScalar(.013)
      else pose.scale.set(.04, .045 + .022*(i%4), .035)
      pose.updateMatrix()
      mesh.current.setMatrixAt(i, pose.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
    <octahedronGeometry />
    {lights ? <meshBasicMaterial color="#08f7fe" /> :
      <meshStandardMaterial metalness={.82} roughness={.28} color="#a1b4cc" />}
  </instancedMesh>
}

function Wave() {
  const ring = useRef<Mesh>(null!)
  const material = useRef<ShaderMaterial>(null!)
  const clock = useAssembly()
  useFrame(({camera}) => {
    const u = clock.wave
    ring.current.visible = u>0 && u<1
    ring.current.scale.setScalar(.45+1.82*u)
    ring.current.quaternion.copy(camera.quaternion)
    material.current.uniforms.power.value = clock.pulse
  })
  return <mesh ref={ring}>
    <planeGeometry args={[2.4,2.4]} />
    <shaderMaterial ref={material} transparent depthWrite={false} uniforms={{power:{value:0}}}
      vertexShader="varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
      fragmentShader="varying vec2 v; uniform float power; void main(){
        float d=length(v)-.92;
        float a=.38*exp(-190.*d*d)+.16*exp(-24.*(d+.13)*(d+.13));
        gl_FragColor=vec4(.12,.94,1.,power*a);
      }" />
  </mesh>
}

function Engine() {
  const body = useRef<Group>(null!)
  const clock = useAssembly()
  useFrame(() => {
    body.current.position.y = .052 * Math.sin(clock.idle*.82)
    body.current.rotation.x = clock.pitch + clock.py*.19 + clock.scroll*.23
    body.current.rotation.y = clock.yaw + clock.px*.22 + clock.scroll*.44 + .065 * Math.sin(clock.idle*.41)
  })
  return <group ref={body}>
    <Mechanism />
    <Nucleus />

    <Debris />
    <Debris lights />
  </group>
}

export default function Reactor({input,active,onFail,playing,finish}: {input:Input, playing:boolean, finish:()=>void, active:boolean, onFail:()=>void}) {
  return <Canvas camera={{position:[0,0,8], fov:34}} dpr={[1,1.25]}
    frameloop={active ? 'always' : 'never'}
    gl={{alpha:true, antialias:true, toneMapping:ACESFilmicToneMapping, toneMappingExposure:.8}}>
    <Assembly input={input} active={active} playing={playing} finish={finish}>
      <Quality input={input} active={active} />
      <Studio onFail={onFail} />
      <Engine />
      <Wave />
      <Field />
    </Assembly>
  </Canvas>
}
