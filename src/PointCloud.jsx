import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { armShape, boardShape, chairShape, galaxyShape, helixShape, textShape } from './shapes'
import { fragment, vertex } from './shaders'
import { name } from './content'

export default function PointCloud({ count, progress, reduced }) {
  const { viewport, size, invalidate } = useThree()
  const narrow = size.width < 760
  const force = useRef(0)
  const target = useRef(new THREE.Vector2(99, 99))

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const seed = Float32Array.from({ length: count }, Math.random)
    const lines = narrow ? name : [name.join(' ')]
    const attr = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s))
    attr('position', textShape(lines, count), 3)
    attr('p1', chairShape(count), 3)
    attr('p2', helixShape(count), 3)
    attr('p3', armShape(count), 3)
    attr('p4', boardShape(count), 3)
    attr('p5', galaxyShape(count), 3)
    attr('seed', seed, 1)
    return g
  }, [count, narrow])
  useEffect(() => () => geometry.dispose(), [geometry])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uIntro: { value: reduced ? 1 : 0 },
      uSize: { value: 30 },
      uForce: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uOffset: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()) },
      uScale: { value: [1, 1, 1, 1, 1, 1] },
    }),
    [reduced],
  )
  const material = useRef()

  // Fit every shape to the window: beside the text on wide screens, above it on phones.
  useEffect(() => {
    const u = material.current.uniforms
    const { width: w, height: h } = viewport
    const x = narrow ? 0 : w * 0.22
    const y = narrow ? h * 0.17 : 0
    const s = narrow ? Math.min(w * 0.36, h * 0.2) : Math.min(w * 0.2, h * 0.33)
    u.uOffset.value[0].set(0, h * 0.05, 0)
    u.uOffset.value[1].set(x, y, 0)
    u.uOffset.value[2].set(x, y, 0)
    u.uOffset.value[3].set(x * 1.05, y, 0)
    u.uOffset.value[4].set(x, y, 0)
    u.uOffset.value[5].set(x * 0.9, y, 0)
    u.uScale.value = [w * (narrow ? 0.84 : 0.86), s, s * 0.88, s * 0.88, s * (narrow ? 0.95 : 0.76), s * 0.74]
    u.uSize.value = size.height * Math.min(devicePixelRatio, 2) * (narrow ? 0.034 : 0.036)
    invalidate()
  }, [viewport, size, narrow, invalidate])

  useEffect(() => {
    if (reduced) return
    const tween = gsap.to(material.current.uniforms.uIntro, { value: 1, duration: 3, ease: 'power2.inOut' })
    const move = (e) => {
      target.current.set(
        (e.clientX / innerWidth - 0.5) * viewport.width,
        -(e.clientY / innerHeight - 0.5) * viewport.height,
      )
      if (force.current === 0) material.current.uniforms.uMouse.value.set(target.current.x, target.current.y, 0)
      force.current = 1
    }
    const leave = () => (force.current = 0)
    const lift = (e) => e.pointerType !== 'mouse' && leave()
    addEventListener('pointermove', move)
    addEventListener('pointerdown', move)
    addEventListener('pointerup', lift)
    addEventListener('pointercancel', lift)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      tween.kill()
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', move)
      removeEventListener('pointerup', lift)
      removeEventListener('pointercancel', lift)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [reduced, viewport])

  useFrame((_, dt) => {
    const u = material.current.uniforms
    if (reduced) {
      u.uProgress.value = Math.round(progress.current)
      return
    }
    const ease = 1 - Math.exp(-dt * 7)
    u.uTime.value += Math.min(dt, 0.05)
    u.uProgress.value += (progress.current - u.uProgress.value) * ease
    u.uForce.value += (force.current - u.uForce.value) * ease
    u.uMouse.value.x += (target.current.x - u.uMouse.value.x) * ease
    u.uMouse.value.y += (target.current.y - u.uMouse.value.y) * ease
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        args={[{ uniforms, vertexShader: vertex, fragmentShader: fragment }]}
        transparent
        depthWrite={false}
      />
    </points>
  )
}
