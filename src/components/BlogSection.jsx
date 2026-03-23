import React from 'react'
import './BlogSection.css'

import blogImg1 from '../assets/image/blog/img-container.png'
import blogImg2 from '../assets/image/blog/img-container-1.png'
import blogImg3 from '../assets/image/blog/img-container-2.png'
import blogImg4 from '../assets/image/blog/img-container-3.png'
import arrowLeft from '../assets/image/icons/arrow-left.svg'
import arrowRight from '../assets/image/icons/arrow-right.svg'
import SliderBase from './SliderBase'

const defaultPosts = [
  {
    image: blogImg1,
    tag: 'Инструкция',
    title: 'Доставка день в день',
    text: 'Груз уходит утром, приходит вечером. Срочная доставка — это не обещание,...'
  },
  {
    image: blogImg2,
    tag: 'Новости',
    title: 'Как перевозить электронику',
    text: 'Благодаря оптимизированной логистике, доставка день в день стала...'
  },
  {
    image: blogImg3,
    tag: 'Новости',
    title: 'Как не потерять посылку',
    text: 'Узнайте, как правильно упаковать электронику, чтобы избежать поврежд...'
  },
  {
    image: blogImg4,
    tag: 'Новости',
    title: 'Как работает фулфилмент',
    text: 'Советы экспертов о том, как обеспечить сохранность вашей посылки на каждо...'
  }
]

export default function BlogSection({
  title = 'Читайте наш блог',
  posts = defaultPosts,
  telegramLink = '#'
}) {
  return (
    <SliderBase items={posts}>
      {({ step, maxStep, goTo, sliderRef, trackRef, trackStyle, swipeHandlers, progressRef, progressStyle, onProgressClick }) => (
        <section className="blog-section">
          <div className="blog-section-top">
            <h2 className="blog-section-title">{title}</h2>
            <div className="blog-section-buttons">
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

          <div className="blog-section-slider" ref={sliderRef}>
            <div
              ref={trackRef}
              className="blog-section-track"
              style={trackStyle}
              {...swipeHandlers}
            >
              {posts.map((post, idx) => (
                <article key={idx} className="blog-card">
                  <div className="blog-card-image">
                    <img src={post.image} alt={post.title} />
                  </div>
                  <div className="blog-card-body">
                    <span className="blog-card-tag">{post.tag}</span>
                    <h3 className="blog-card-title">{post.title}</h3>
                    <p className="blog-card-text">{post.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="slider-progress" onClick={onProgressClick}>
            <div className="slider-progress-thumb" ref={progressRef} style={progressStyle} />
          </div>
          <a href={telegramLink} className="blog-section-tg-btn">
            Перейти в наш телеграм
          </a>
        </section>
      )}
    </SliderBase>
  )
}

