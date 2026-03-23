import React from 'react'

import './DifferentSection.css'
import gear from '../assets/image/different/gear.png'
import van from '../assets/image/different/van.png'
import box from '../assets/image/different/box.png'
import folder from '../assets/image/different/folder.png'
import arrowLeft from '../assets/image/icons/arrow-left.svg'
import arrowRight from '../assets/image/icons/arrow-right.svg'
import SliderBase from './SliderBase'

const slidesData = [
  {
    img: box,
    title: 'Доставка день в день',
    text: 'Экспресс доставка грузов по Москве и Московской области в день заказа'
  },
  {
    img: folder,
    title: 'Легальность и штат',
    text: 'Работа исключительно с лицензированными перевозчиками и нанятыми водителями'
  },
  {
    img: van,
    title: 'Собственный автопарк',
    text: 'Более 200 машин на балансе компании позволяют гарантировать сроки'
  },
  {
    img: gear,
    title: 'Технология',
    text: 'Собственная система отслеживания и управления логистикой в реальном времени'
  }
]

function DifferentSection() {
  return (
    <section className="different">
      <div className="container">
        <div className="different-content">
          <SliderBase items={slidesData}>
            {({ step, maxStep, goTo, sliderRef, trackRef, trackStyle, swipeHandlers, progressRef, progressStyle, onProgressClick }) => (
              <>
                <div className="different-top">
                  <h2 className="different-title">Что отличает нас</h2>
                  <div className="different-buttons">
                    <button
                      onClick={() => goTo(step - 1)}
                      className="slider-btn prev"
                      disabled={step === 0}
                    >
                      <img src={arrowLeft} alt="Previous" />
                    </button>
                    <button
                      onClick={() => goTo(step + 1)}
                      className="slider-btn next"
                      disabled={step >= maxStep}
                    >
                      <img src={arrowRight} alt="Next" />
                    </button>
                  </div>
                </div>
                <div className="different-slider" ref={sliderRef}>
                  <div
                    className="slider-track"
                    ref={trackRef}
                    style={trackStyle}
                    {...swipeHandlers}
                  >
                    {slidesData.map((slide, idx) => (
                      <div key={idx} className="feature-card">
                        <img src={slide.img} alt={slide.title} className="card-image" />
                        <h3>{slide.title}</h3>
                        <p>{slide.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="slider-progress" onClick={onProgressClick}>
                  <div className="slider-progress-thumb" ref={progressRef} style={progressStyle} />
                </div>
              </>
            )}
          </SliderBase>
      </div>
      </div>
    </section>
  )
}

export default DifferentSection

