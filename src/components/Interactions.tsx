import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { cx } from '../lib/cx'

/** A thin violet line across the top that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 })
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-violet to-violet-light" />
}

/**
 * A soft violet glow that trails the pointer and swells over anything
 * clickable. Fine pointers only, and gone with reduced motion.
 */
export function PointerAura() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [fine, setFine] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    setFine(mq.matches)
    const onChange = () => setFine(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!fine || reduce) return
    const el = ref.current
    if (!el) return
    let raf = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let tx = x
    let ty = y
    let scale = 1
    let targetScale = 1

    const onMove = (e: globalThis.PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      const target = e.target instanceof Element ? e.target : null
      targetScale = target?.closest('a, button, [role="button"], input, textarea, select') ? 1.45 : 1
    }
    const tick = () => {
      x += (tx - x) * 0.14
      y += (ty - y) * 0.14
      scale += (targetScale - scale) * 0.12
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [fine, reduce])

  if (!fine || reduce) return null
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[65] size-[320px] rounded-full opacity-[0.16] blur-3xl"
      style={{ background: 'radial-gradient(circle, var(--color-violet) 0%, transparent 62%)' }}
    />
  )
}

/**
 * Tilts its child towards the pointer in 3D. Used on project tiles; it resets
 * on leave and does nothing when the reader prefers reduced motion.
 */
export function Tilt({ children, className, strength = 6 }: { children: ReactNode; className?: string; strength?: number }) {
  const reduce = useReducedMotion()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const springX = useSpring(rx, { stiffness: 220, damping: 24, mass: 0.4 })
  const springY = useSpring(ry, { stiffness: 220, damping: 24, mass: 0.4 })

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return
    const rect = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - rect.left) / rect.width - 0.5) * strength)
    rx.set(-((e.clientY - rect.top) / rect.height - 0.5) * strength)
  }

  return (
    <motion.div
      className={cx('h-full', className)}
      style={{ rotateX: springX, rotateY: springY, transformPerspective: 1100 }}
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}
