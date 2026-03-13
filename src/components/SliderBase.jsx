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
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0 })
  const offsetRef = useRef(0)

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

  const startDrag = (clientX) => {
    dragRef.current = { active: true, startX: clientX, startOffset: offsetRef.current }
    setIsDragging(true)
  }

  const moveDrag = (clientX) => {
    if (!dragRef.current.active) return
    const delta = dragRef.current.startX - clientX
    const max = getMaxOffset()
    const next = Math.max(0, Math.min(dragRef.current.startOffset + delta, max))
    if (trackRef.current) {
      trackRef.current.style.transition = 'none'
      trackRef.current.style.transform = `translateX(-${next}px)`
    }
    offsetRef.current = next
  }

  const endDrag = () => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setIsDragging(false)

    const cur = offsetRef.current
    const nearest = findNearestStep(cur)
    const offsets = trackRef.current?._stepOffsets
    if (!offsets) return

    const snapOffset = offsets[nearest]
    if (trackRef.current) {
      trackRef.current.style.transition = 'transform 0.45s cubic-bezier(.25,.46,.45,.94)'
      trackRef.current.style.transform = `translateX(-${snapOffset}px)`
    }
    setStep(nearest)
    setOffset(snapOffset)
  }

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

  return children({
    items,
    step,
    maxStep,
    offset,
    goTo,
    sliderRef,
    trackRef,
    swipeHandlers,
    trackStyle
  })
}

export default SliderBase

