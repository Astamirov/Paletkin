import React, { useEffect, useRef, useState } from 'react'
import '../pages/About.css'

const stepsData = [
  {
    num: '01',
    title: 'Оставьте заявку',
    text: 'Заполните форму на сайте или позвоните нам. Менеджер уточнит детали груза, маршрут и рассчитает точную стоимость перевозки.'
  },
  {
    num: '02',
    title: 'Заключите договор',
    text: 'Согласуем условия и подпишем договор-заявку. Мы зафиксируем цену, сроки и ответственность, чтобы вы были уверены в надёжности.'
  },
  {
    num: '03',
    title: 'Получите услугу',
    text: 'Мы заберём груз, оформим документы и доставим его получателю. Вы сможете отслеживать статус перевозки на каждом этапе.'
  },
  {
    num: '04',
    title: 'Оплатите услуги',
    text: 'После выполнения работы мы предоставим полный пакет закрывающих документов. Оплата производится согласно условиям договора.'
  }
]

function StepsSection() {
  const sectionRef = useRef(null)
  const timelineRef = useRef(null)
  const lineRef = useRef(null)
  const [visibleSteps, setVisibleSteps] = useState({})

  const updateLine = () => {
    const line = lineRef.current
    const timeline = timelineRef.current
    if (!line || !timeline) return

    const markers = timeline.querySelectorAll('.steps-marker')
    if (markers.length < 2) return

    // Используем offsetTop вместо getBoundingClientRect,
    // чтобы трансформы анимации (.steps-item translateY) не влияли на расчёт
    const getOffsetFromTimeline = (el) => {
      let top = 0
      while (el && el !== timeline) {
        top += el.offsetTop
        el = el.offsetParent
      }
      return top
    }

    const firstCenter = getOffsetFromTimeline(markers[0]) + markers[0].offsetHeight / 2
    const lastCenter =
      getOffsetFromTimeline(markers[markers.length - 1]) +
      markers[markers.length - 1].offsetHeight / 2

    line.style.top = firstCenter + 'px'
    line.style.height = lastCenter - firstCenter + 'px'
    line.style.bottom = 'auto'
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    updateLine()

    const resizeObserver = new ResizeObserver(updateLine)
    resizeObserver.observe(section)

    const items = section.querySelectorAll('.steps-item')
    const observers = Array.from(items).map((el, i) => {
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisibleSteps((prev) => ({ ...prev, [i]: true }))
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -80px 0px' }
      )
      obs.observe(el)
      return obs
    })

    return () => {
      resizeObserver.disconnect()
      observers.forEach((obs) => obs.disconnect())
    }
  }, [])

  const titleVisible = Object.keys(visibleSteps).length > 0

  return (
    <section ref={sectionRef} className="steps-section">
      <div className="container">
        <div className="steps-content">
          <h2 className={`steps-title ${titleVisible ? 'steps-title--visible' : ''}`}>
            Работа с нами проходит в 4 этапа
          </h2>
          <div ref={timelineRef} className="steps-timeline">
            <div ref={lineRef} className="steps-line" />
            {stepsData.map((step, i) => (
              <div
                key={i}
                className={`steps-item ${visibleSteps[i] ? 'steps-item--visible' : ''}`}
              >
                <div className="steps-marker-wrap">
                  <div className="steps-marker">
                    <span className="steps-marker-dot" />
                  </div>
                  <span className="steps-number">{step.num}</span>
                </div>
                <div className="steps-body">
                  <h3 className="steps-heading" title={step.title}>
                    {step.title}
                  </h3>
                  <p className="steps-text">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default StepsSection

