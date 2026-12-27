import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Points, ShaderMaterial } from 'three'
import { useAssembly } from './useAssembly'

export function Field() {
  const small = useThree(s => s.size.width < 400)
  const clock = useAssembly()
  const points = useRef<Points>(null!)
  const shader = useRef<ShaderMaterial>(null!)
  const seeds = useMemo(() => {
    const data = new Float32Array((small ? 54 : 116)*3)
    for (let i=0;i<data.length;i++) data[i] = ((i*137.79)%101)/101
    return data
  }, [small])
  const uniforms = useMemo(() => ({
    t:{value:0}, pulse:{value:0}, wave:{value:0}, hover:{value:0},
    mx:{value:0}, my:{value:0}, spread:{value:0}, scroll:{value:0}
  }),[])
  useFrame(({gl}) => {
    const count = Number(gl.domElement.dataset.count || 116)
    points.current.geometry.setDrawRange(0, Math.round(count*(small ? .46 : 1)))
    const u = shader.current.uniforms
    u.t.value = clock.time+clock.spin
    u.hover.value = clock.hover
    u.wave.value = clock.wave
    u.pulse.value = clock.pulse
    u.mx.value = clock.mx
    u.my.value = -clock.my
    u.scroll.value = clock.scroll
    u.spread.value = clock.spread
  })
  return <points ref={points} frustumCulled={false}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[seeds,3]} />
    </bufferGeometry>
    <shaderMaterial ref={shader} uniforms={uniforms} transparent depthWrite={false}
      vertexShader={`
        uniform float t,pulse,wave,hover,mx,my,spread,scroll;
        varying vec4 tint; varying vec2 tangent;
        void main(){
          float seed=position.x*472.31;
          float depth=sin(seed*4.77);
          float angle=seed+t*(.06+.05*depth);
          float r=1.74+.49*fract(seed*6.82)+spread*.59+scroll*.72;
          float burst=step(.65,position.y);
          r=mix(r,.38+wave*(1.5+.7*position.z),burst*pulse);
          vec3 p=vec3(cos(angle)*r,sin(angle)*r,depth*.83);
          vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
          vec2 d=clip.xy/clip.w-vec2(mx,my);
          clip.xy+=d*hover*exp(-14.*dot(d,d))*clip.w*.86;
          tangent=vec2(-sin(angle),-cos(angle));
          gl_Position=clip;
          gl_PointSize=2.+1.8*position.y+hover+3.*pulse;
          vec3 c=depth<-.3?vec3(.72,.28,1.):depth>.65?vec3(.9,1.,1.):vec3(.05,.93,1.);
          tint=vec4(c,(.22+.23*position.z+.18*hover+.55*pulse)*(.78+.22*sin(seed+t*2.)));
        }`}
      fragmentShader={`
        varying vec4 tint; varying vec2 tangent;
        void main(){
          vec2 q=gl_PointCoord-.5;
          float d=length(q+tangent*clamp(-dot(q,tangent),0.,.16));
          gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.03,.5,d)));
        }`}/>
  </points>
}
