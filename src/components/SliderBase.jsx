/**
 * Универсальная логика слайдера.
 *
 * Управляет:
 * - шагом (step)
 * - максимальным шагом (maxStep)
 * - смещением трека (offset)
 * - рефами контейнера и трека (sliderRef, trackRef)
 *
 * Рендер полностью на вашей стороне через render-prop `children`.
 * Это позволяет в каждом блоке делать свои уникальные карточки и разметку,
 * при этом логика пролистывания и range‑ползунка одна на весь проект.
 */

import { useCallback, useEffect, useRef, useState } from 'react'

function SliderBase({ items = [], initialStep = 0, children }) {
  const [step, setStep] = useState(initialStep)
  const [maxStep, setMaxStep] = useState(0)
  const [offset, setOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const sliderRef = useRef(null)
  const trackRef = useRef(null)
  const progressRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0 })
  const offsetRef = useRef(0)
  const velocityRef = useRef(0)
  const lastMoveRef = useRef({ x: 0, time: 0 })
  const momentumRaf = useRef(null)

  useEffect(() => { offsetRef.current = offset }, [offset])

  const measure = useCallback(() => {
    if (!trackRef.current || !sliderRef.current) return

    const trackWidth = trackRef.current.scrollWidth
    const viewWidth = sliderRef.current.offsetWidth
    const overflow = trackWidth - viewWidth

    if (overflow <= 0) {
      trackRef.current._stepOffsets = [0]
      setMaxStep(0)
      setOffset(0)
      setStep(0)
      return
    }

    const cards = trackRef.current.children
    if (!cards.length) return

    const stepOffsets = [0]

    for (let i = 1; i < cards.length; i++) {
      const snap = cards[i].offsetLeft
      if (snap >= overflow) {
        stepOffsets.push(overflow)
        break
      }
      stepOffsets.push(snap)
    }

    if (stepOffsets[stepOffsets.length - 1] < overflow) {
      stepOffsets.push(overflow)
    }

    trackRef.current._stepOffsets = stepOffsets

    const newMax = stepOffsets.length - 1
    setMaxStep(newMax)

    setStep((prev) => {
      const clamped = Math.min(prev, newMax)
      setOffset(stepOffsets[clamped])
      return clamped
    })
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    const el = sliderRef.current
    if (el && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure)
      ro.observe(el)
      return () => {
        window.removeEventListener('resize', measure)
        ro.disconnect()
      }
    }
    return () => window.removeEventListener('resize', measure)
  }, [measure, items.length])

  const goTo = (newStep) => {
    const offsets = trackRef.current?._stepOffsets
    if (!offsets) return

    const clamped = Math.max(0, Math.min(newStep, maxStep))
    setStep(clamped)
    setOffset(offsets[clamped])
  }

  const getMaxOffset = () => {
    const offsets = trackRef.current?._stepOffsets
    return offsets ? offsets[offsets.length - 1] : 0
  }

  const findNearestStep = (px) => {
    const offsets = trackRef.current?._stepOffsets
    if (!offsets) return 0
    let nearest = 0
    let minDist = Infinity
    for (let i = 0; i < offsets.length; i++) {
      const d = Math.abs(px - offsets[i])
      if (d < minDist) { minDist = d; nearest = i }
    }
    return nearest
  }

  const updateProgressBar = (px) => {
    if (!progressRef.current) return
    const max = getMaxOffset()
    const pct = max > 0 ? (px / max) * 75 : 0
    progressRef.current.style.left = pct + '%'
    progressRef.current.style.transition = 'none'
  }

  const startDrag = useCallback((clientX) => {
    if (momentumRaf.current) cancelAnimationFrame(momentumRaf.current)
    dragRef.current = { active: true, startX: clientX, startOffset: offsetRef.current }
    velocityRef.current = 0
    lastMoveRef.current = { x: clientX, time: Date.now() }
    setIsDragging(true)
  }, [])

  const moveDrag = useCallback((clientX) => {
    if (!dragRef.current.active) return
    const now = Date.now()
    const dt = now - lastMoveRef.current.time
    if (dt > 0) {
      velocityRef.current = (lastMoveRef.current.x - clientX) / dt
    }
    lastMoveRef.current = { x: clientX, time: now }

    const delta = dragRef.current.startX - clientX
    const max = getMaxOffset()
    const next = Math.max(0, Math.min(dragRef.current.startOffset + delta, max))
    if (trackRef.current) {
      trackRef.current.style.transition = 'none'
      trackRef.current.style.transform = `translateX(-${next}px)`
    }
    offsetRef.current = next
    updateProgressBar(next)
  }, [])

  const endDrag = useCallback(() => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setIsDragging(false)

    const max = getMaxOffset()
    let vel = velocityRef.current * 1000 // px/s
    const friction = 0.95

    const animate = () => {
      vel *= friction
      if (Math.abs(vel) < 0.5) {
        const cur = offsetRef.current
        const nearest = findNearestStep(cur)
        setStep(nearest)
        setOffset(cur)
        return
      }
      const next = Math.max(0, Math.min(offsetRef.current + vel * 0.016, max))
      offsetRef.current = next
      if (trackRef.current) {
        trackRef.current.style.transition = 'none'
        trackRef.current.style.transform = `translateX(-${next}px)`
      }
      updateProgressBar(next)
      momentumRaf.current = requestAnimationFrame(animate)
    }

    momentumRaf.current = requestAnimationFrame(animate)
  }, [])

  const swipeHandlers = {
    onTouchStart: (e) => {
      if (e.touches?.length > 0) startDrag(e.touches[0].clientX)
    },
    onTouchMove: (e) => {
      if (e.touches?.length > 0) moveDrag(e.touches[0].clientX)
    },
    onTouchEnd: () => endDrag(),
    onMouseDown: (e) => {
      e.preventDefault()
      startDrag(e.clientX)
      const onMove = (ev) => moveDrag(ev.clientX)
      const onUp = () => {
        endDrag()
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
      }
      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
    }
  }

  const trackStyle = {
    transform: `translateX(-${offset}px)`,
    transition: isDragging ? 'none' : 'transform 0.45s cubic-bezier(.25,.46,.45,.94)'
  }

  const maxOff = getMaxOffset()
  const progressStyle = {
    left: maxOff > 0 ? `${(offset / maxOff) * 75}%` : '0%',
    transition: isDragging ? 'none' : 'left 0.45s cubic-bezier(.25,.46,.45,.94)'
  }

  const onProgressClick = (e) => {
    const bar = e.currentTarget
    const rect = bar.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const pct = clickX / rect.width
    const maxOffset = getMaxOffset()
    const targetOffset = pct * maxOffset
    const nearest = findNearestStep(targetOffset)
    goTo(nearest)
  }

  return children({
    items,
    step,
    maxStep,
    offset,
    goTo,
    sliderRef,
    trackRef,
    progressRef,
    swipeHandlers,
    trackStyle,
    progressStyle,
    onProgressClick
  })
}

export default SliderBase

