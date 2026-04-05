import { useMemo, useState } from 'react'
import './OnlineTable.css'
import '../components/Calculator.css'

import FaqSection from '../components/FaqSection'
import OfferSection from '../components/OfferSection'
import Breadcrumbs from '../components/Breadcrumbs'
import arrowIcon from '../assets/image/icons/arrow.svg'
import vehicleIcon from '../assets/image/cars/vehicle-image-container.png'
import carKabluk from '../assets/image/cars/item-car5.png'
import carFurgon from '../assets/image/cars/item-car4.png'
import carGazel from '../assets/image/cars/item-car3.png'
import carFura3 from '../assets/image/cars/item-car2.png'
import carFura5 from '../assets/image/cars/item-car.png'

const popularRoutes = [
  { id: 'all', label: 'Все' },
  { id: 'msk-spb', from: 'Москва', to: 'СПБ' },
  { id: 'msk-kzn', from: 'Москва', to: 'Казань' },
  { id: 'spb-msk', from: 'СПБ', to: 'Москва' },
  { id: 'msk-nn', from: 'Москва', to: 'Нижний-Новгород' },
  { id: 'kzn-nn', from: 'Казань', to: 'Нижний-Новгород' },
  { id: 'msk-sochi', from: 'Москва', to: 'Сочи' },
  { id: 'msk-kaliningrad', from: 'Москва', to: 'Калининград' }
]

//  { id: 'Каблук', label: 'Каблук', img: carKabluk },
//                   { id: 'Фургон', label: 'Фургон', img: carFurgon },
//                   { id: 'Газель 1,5 т', label: 'Газель 1,5 т', img: carGazel },
//                   { id: 'Фура 3 т', label: 'Фура 3 т', img: carFura3 },
//                   { id: 'Фура 5 т', label: 'Фура 5 т', img: carFura5 }

const shipmentsMock = [
  {
    id: '2AD30X042',
    routeId: 'msk-spb',
    vehicle: 'Фургон',
    img: carFurgon,
    deadline: '01:23:45:59',
    customer: 'ПКК EXPRESS',
    customerType: 'Логист. компания',
    fromCity: 'Москва',
    fromAddress: 'ул. Волжская, 32',
    toCity: 'Санкт-Петербург',
    toAddress: 'пр. Невский, 100',
    fillLevel: '132 м³ / 3,2 паллета / 912 кг',
    dateTime: '2026-09-12T17:00:00',
    status: 'Почти заполнен'
  },
  {
    id: '4KHD9201',
    routeId: 'msk-kzn',
    vehicle: 'Фура 3 т',
    img: carFura3,
    deadline: '15:32:59',
    customer: 'OZON',
    customerType: 'Маркетплейс',
    fromCity: 'Москва',
    fromAddress: 'ул. Петровка, 28',
    toCity: 'Казань',
    toAddress: 'ул. Баумана, 7',
    fillLevel: '110 м³ / 2,8 паллета / 850 кг',
    dateTime: '2026-09-15T12:00:00',
    status: 'Почти заполнен'
  },
  {
    id: 'R2D20877',
    routeId: 'spb-msk',
    vehicle: 'Фура 5 т',
    img: carFura5,
    deadline: '23:45:59',
    customer: 'OZON',
    customerType: 'Маркетплейс',
    fromCity: 'Санкт-Петербург',
    fromAddress: 'ул. Тверская, 15',
    toCity: 'Москва',
    toAddress: 'ул. Лушина, 10',
    fillLevel: '95 м³ / 2,5 паллета / 720 кг',
    dateTime: '2026-09-13T14:00:00',
    status: 'Почти заполнен'
  },
  {
    id: 'BB79K2E2',
    routeId: 'msk-nn',
    vehicle: 'Фура 3 т',
    img: carFura3,
    deadline: '00:00',
    customer: 'Я.Маркет',
    customerType: 'Маркетплейс',
    fromCity: 'Москва',
    fromAddress: 'ул. Арбат, 1',
    toCity: 'Нижний Новгород',
    toAddress: 'ул. Кремлевская, 4',
    fillLevel: '145 м³ / 3,5 паллета / 1050 кг',
    dateTime: '2026-09-03T18:00:00',
    status: 'Закрыт'
  },
  {
    id: 'M90L451P',
    routeId: 'msk-nn',
    vehicle: 'Газель 1,5 т',
    img: carGazel,
    deadline: '00:00',
    customer: 'OZON',
    customerType: 'Маркетплейс',
    fromCity: 'Москва',
    fromAddress: 'ул. Охотный ряд, 2',
    toCity: 'Нижний Новгород',
    toAddress: 'ул. Декабристов, 1',
    fillLevel: '100 м³ / 2 паллеты / 780 кг',
    dateTime: '2026-09-02T09:00:00',
    status: 'Открыт'
  }
]

function generateMonth(date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  const weeks = []
  let week = []

  const padding = (first.getDay() + 6) % 7
  for (let i = 0; i < padding; i++) week.push(null)
  for (let day = 1; day <= last.getDate(); day++) {
    week.push(new Date(year, month, day))
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  }
  while (week.length < 7) week.push(null)
  weeks.push(week)
  return weeks
}

function monthName(d) {
  const m = d.toLocaleDateString('ru-RU', { month: 'long' })
  return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + d.getFullYear()
}

function formatDateTimeHuman(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatDateHuman(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function DateFilter({ value, onChange, triggerLabel }) {
  const [open, setOpen] = useState(false)
  const [calendarDate, setCalendarDate] = useState(() =>
    value ? new Date(value) : new Date()
  )
  const [tempDate, setTempDate] = useState(() =>
    value ? new Date(value) : new Date()
  )
  const [time, setTime] = useState({ h: '00', m: '00' })

  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(today.getDate() + 1)
  const week = new Date()
  week.setDate(today.getDate() + 7)

  const handleDayClick = (day) => {
    if (!day) return
    const updated = new Date(tempDate)
    updated.setFullYear(day.getFullYear(), day.getMonth(), day.getDate())
    setTempDate(updated)
  }

  const quickSet = (days) => {
    const d = new Date()
    d.setDate(d.getDate() + days)
    setTempDate(d)
    setCalendarDate(new Date(d))
  }

  const apply = () => {
    const iso = tempDate.toISOString().slice(0, 10)
    onChange(iso)
    setOpen(false)
  }

  const handleTimeChange = (field, val) => {
    const num = parseInt(val, 10)
    if (isNaN(num)) return
    const max = field === 'h' ? 23 : 59
    setTime((prev) => ({ ...prev, [field]: String(Math.max(0, Math.min(num, max))).padStart(2, '0') }))
  }

  return (
    <div className="shipments-date-control">
      <div className="date-field">
        <div className="date-input-wrapper" onClick={() => setOpen(true)}>
          {triggerLabel ? (
            <button type="button" className="schedule-open-btn">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="3" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                <path d="M2 7h14" stroke="currentColor" strokeWidth="1.6"/>
                <path d="M6 1v3M12 1v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
              {triggerLabel}
              {value && <span className="schedule-open-btn__dot" />}
            </button>
          ) : (
            <>
              <input
                type="text"
                className="field-input"
                placeholder="Выбрать дату"
                readOnly
                value={value ? formatDateHuman(value) : ''}
              />
              <button type="button" className="calendar-btn">
                📅
              </button>
            </>
          )}
        </div>

        {open && (
          <>
            <div className="date-modal-overlay" onClick={() => setOpen(false)} />
            <div className="date-modal">
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                <div className="modal-header-left">

                  <div className="modal-month">{monthName(calendarDate)}</div>
                  <button
                      type="button"
                      className="modal-nav-btn"
                      onClick={() =>
                        setCalendarDate(
                          (prev) =>
                            new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                        )
                      }
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="modal-nav-btn"
                      onClick={() =>
                        setCalendarDate(
                          (prev) =>
                            new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                        )
                      }
                    >
                      ›
                    </button>
                </div>
                  <div className="modal-header-right">
                    <button
                      type="button"
                      className="modal-close"
                      onClick={() => setOpen(false)}
                    >
                      ×
                    </button>
                  </div>
                </div>

                <table className="calendar-table">
                  <thead>
                    <tr>
                      {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
                        <th key={d}>{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {generateMonth(calendarDate).map((weekRow, wIdx) => (
                      <tr key={wIdx}>
                        {weekRow.map((day, dIdx) => {
                          if (!day) return <td key={dIdx}></td>
                          const isSelected =
                            tempDate &&
                            tempDate.toDateString() === day.toDateString()
                          return (
                            <td
                              key={dIdx}
                              className={isSelected ? 'selected' : ''}
                              onClick={() => handleDayClick(day)}
                            >
                              {day.getDate()}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="modal-quick">
                  <button type="button" onClick={() => quickSet(0)}>
                    Сегодня
                  </button>
                  <button type="button" onClick={() => quickSet(1)}>
                    Завтра
                  </button>
                  <button type="button" onClick={() => quickSet(7)}>
                    {week.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                  </button>
                </div>

                <div className="modal-time">
                  <label>Время <span className='modal-time-required'>*</span></label>
                  <div className="time-inputs">
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={time.h}
                      onChange={(e) => handleTimeChange('h', e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={time.m}
                      onChange={(e) => handleTimeChange('m', e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => { onChange(''); setTempDate(new Date()); setOpen(false) }}>
                    Сбросить
                  </button>
                  <button type="button" onClick={apply}>
                    Применить
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function OnlineTable() {
  const [selectedRouteIds, setSelectedRouteIds] = useState(['all'])
  const [appliedRouteIds, setAppliedRouteIds] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [filterModalOpen, setFilterModalOpen] = useState(false)
  const [sortBy, setSortBy] = useState('popular')
  const [vehicleFilter, setVehicleFilter] = useState(null)
  const [cargoType, setCargoType] = useState('regular')
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [pageInput, setPageInput] = useState('1')

  const filterCount = (sortBy !== 'popular' ? 1 : 0) + (vehicleFilter ? 1 : 0) + (selectedDate ? 1 : 0)
  const pageSize = 5

  const filteredShipments = useMemo(() => {
    let base = shipmentsMock
      .filter((s) =>
        appliedRouteIds.length
          ? appliedRouteIds.includes(s.routeId)
          : true
      )
      .filter((s) =>
        selectedDate ? s.dateTime.slice(0, 10) === selectedDate : true
      )
      .filter((s) => (vehicleFilter ? s.vehicle.startsWith(vehicleFilter) : true))
      .filter((s) => {
        if (statusFilter === 'all') return true
        if (statusFilter === 'open') return s.status === 'Открыт'
        if (statusFilter === 'almost') return s.status === 'Почти заполнен'
        if (statusFilter === 'closed') return s.status === 'Закрыт'
        return true
      })

    return base
  }, [appliedRouteIds, selectedDate, vehicleFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredShipments.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filteredShipments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const handleJump = (value) => {
    const n = Number(value)
    if (!Number.isFinite(n)) return
    const clamped = Math.min(Math.max(1, n), totalPages)
    setPage(clamped)
    setPageInput(String(clamped))
  }

  return (
    <div className="page">
      <div className="page__breadcrumbs">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Онлайн-таблица' }]} />
        </div>
      </div>
      <div className="page__content">
    <div className="online-table-page">
      <div className="container">
        <header className="online-table-header">
          <h1 className="online-table-title">Онлайн‑таблица</h1>
          <p className="online-table-subtitle">
            Отслеживайте актуальные отправления в режиме реального времени, находите подходящий рейс
            и бронируйте места для вашего груза.
          </p>
        </header>

        <section className="online-table-popular">
          <div className="popular-header">
            <h2>Популярные маршруты</h2>
            
          </div>
          <div className="popular-routes">
            {popularRoutes.map((route) => {
              const isAll = route.id === 'all'
              const isActive = isAll
                ? selectedRouteIds.includes('all')
                : selectedRouteIds.includes(route.id)

              const baseClass =
                'popular-route' + (isAll ? ' popular-route--all' : '')

              return (
                <button
                  key={route.id}
                  type="button"
                  className={
                    isActive
                      ? `${baseClass} popular-route--active`
                      : baseClass
                  }
                  onClick={() => {
                    if (isAll) {
                      setSelectedRouteIds(['all'])
                      return
                    }
                    setSelectedRouteIds((prev) => {
                      const next = prev.filter((id) => id !== 'all')
                      return next.includes(route.id)
                        ? next.filter((id) => id !== route.id)
                        : [...next, route.id]
                    })
                  }}
                >
                  {route.id === 'all' ? (
                    route.label
                  ) : (
                    <span className="popular-route-inner">
                      <span title={route.from}>{route.from}</span>
                      <img src={arrowIcon} alt="" className="popular-route-arrow" />
                      <span title={route.to}>{route.to}</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className="popular-cta-btn"
            onClick={() => {
              const routes =
                selectedRouteIds.includes('all')
                  ? []
                  : selectedRouteIds.filter((id) => id !== 'all')
              setAppliedRouteIds(routes)
              setPage(1)
            }}
          >
            Применить
          </button>
        </section>

        <section className="online-table-shipments">
          <div className="shipments-header">
            <div className="shipments-header-text">
              <h2>Отправления</h2>
            </div>
            <div className="shipments-header-right">
              <div className="shipments-status-tags">
                {[
                  { id: 'all', label: 'Все уровни заполнения' },
                  { id: 'open', label: 'Идет прием' },
                  { id: 'almost', label: 'Почти заполнен' },
                  { id: 'closed', label: 'Закрыт' }
                ].map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    className={
                      statusFilter === tag.id
                        ? 'status-tag status-tag--active'
                        : 'status-tag'
                    }
                    onClick={() => {
                      setStatusFilter(tag.id)
                      setPage(1)
                    }}
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
              <div className="shipments-header-controls">
                <button
                  type="button"
                  className="shipments-filter-icon-btn"
                  onClick={() => setFilterModalOpen(true)}
                  aria-label="Фильтры"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1.5 3.5h15l-6 7v5l-3-1.5V10.5l-6-7z" fill="currentColor"/>
                  </svg>
                  {filterCount > 0 && (
                    <span className="shipments-filter-badge">{filterCount}</span>
                  )}
                </button>
                <DateFilter
                  value={selectedDate}
                  onChange={(val) => {
                    setSelectedDate(val)
                    setPage(1)
                  }}
                  triggerLabel="Открыть расписание"
                />
              </div>
            </div>
          </div>

            <div className="shipments-table">
            <div className="shipments-row shipments-row--head">
              <div>Дедлайн</div>
              <div>Тип авто</div>
              <div>ID заказа</div>
              <div>Заказчик</div>
              <div>Направление</div>
              <div>Уровень заполненности</div>
              <div>Дата отправки</div>
              <div className='shipments-column-status'>Статус</div>
            </div>
            {pageItems.map((s) => (
              <div key={s.id} className={`shipments-row${s.status === 'Закрыт' ? ' shipments-row--closed' : ''}`}>
                <div className="shipments-row__meta">
                  <div className="cell-deadline"><span className="deadline-pill">{s.deadline}</span></div>
                  <div className="cell-code">{s.id}</div>
                  <div className="cell-ship-date">{formatDateTimeHuman(s.dateTime)}</div>
                  <div className="cell-status">
                    <span
                      className={`status-badge ${
                        s.status === 'Почти заполнен'
                          ? 'status-badge--мало-мест'
                          : `status-badge--${s.status}`
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                </div>
                <div className="cell-vehicle">
                  <img src={s.img} alt="" className="cell-vehicle-icon" />
                  <span>{s.vehicle}</span>
                </div>
                <div className="cell-customer">
                  <div className="customer-name">{s.customer}</div>
                  <div className="customer-type">{s.customerType}</div>
                </div>
                <div className="cell-route">
                  <div className="route-stack">
                    <div className="route-indicator">
                      <span className="route-dot route-dot--start" />
                      <span className="route-line" />
                      <span className="route-dot route-dot--end" />
                    </div>
                    <div className="route-text">
                      <div>
                        <span className="route-city">{s.fromCity}</span>, {s.fromAddress}
                      </div>
                      <div>
                        <span className="route-city">{s.toCity}</span>, {s.toAddress}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="cell-fill">{s.fillLevel}</div>
              </div>
            ))}
            {filteredShipments.length === 0 && (
              <div className="shipments-empty">
                <div className="shipments-empty-icon">
                  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M48 8H16C11.6 8 8 11.6 8 16v32c0 4.4 3.6 8 8 8h32c4.4 0 8-3.6 8-8V16c0-4.4-3.6-8-8-8z" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M20 20h24M20 28h24M20 36h16" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="shipments-empty-text">По выбранным фильтрам отправлений нет</p>
              </div>
            )}
          </div>

          <div className="shipments-footer">
            <div className="shipments-footer-spacer" />
            <div className="shipments-pagination">
              <button
                type="button"
                className="page-btn page-btn--prev"
                // disabled={currentPage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <svg className="page-btn-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 15l-5-5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <span className="page-btn-label">Назад</span>
              </button>
              {Array.from({ length: totalPages }, (_, idx) => {
                const pageNumber = idx + 1
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    className={
                      pageNumber === currentPage
                        ? 'page-btn page-btn--active'
                        : 'page-btn'
                    }
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                )
              })}
              <button
                type="button"
                className="page-btn page-btn--next"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setPage((p) => Math.min(totalPages, p + 1))
                }
              >
                <span className="page-btn-label">Далее</span>
                <svg className="page-btn-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M8 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
            <div className="shipments-page-jump">
              <span>Перейти на страницу</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleJump(pageInput)
                }}
                onBlur={() => handleJump(pageInput)}
              />
            </div>
          </div>
        </section>
      </div>

      <section className="online-table-faq">
        <div className="container">
          <FaqSection
            title="Ответы на вопросы"
            subtitle="Собрали популярные вопросы по работе онлайн‑таблицы и бронированию мест."
            linkTo="/faq"
            linkText="Перейти в раздел FAQ"
          />
        </div>
      </section>

      <OfferSection title="Не нашли нужный рейс?" />

      {filterModalOpen && (
        <div className="shipments-filter-backdrop" onClick={() => setFilterModalOpen(false)}>
          <div
            className="shipments-filter-modal"
            onClick={(e) => {
              e.stopPropagation()
            }}
          >
            <div className="filter-modal-header">
              <h3>Фильтр</h3>
              <button
                type="button"
                className="filter-close"
                onClick={() => setFilterModalOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="filter-group">
              <h4>Сортировать по</h4>
              <div className="filter-chips">
                {[
                  { id: 'popular', label: 'Популярности' },
                  { id: 'few-seats', label: 'Мало мест' },
                  { id: 'many-seats', label: 'Много мест' },
                  { id: 'closed', label: 'Закрыт' },
                  { id: 'soon', label: 'Ближайшая дата отправки' },
                  { id: 'late', label: 'Дальняя дата отправки' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={
                      sortBy === opt.id ? 'filter-chip filter-chip--active' : 'filter-chip'
                    }
                    onClick={() => setSortBy(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h4>Тип авто</h4>
              <div className="filter-vehicles">
                {[
                  { id: 'Каблук', label: 'Каблук', img: carKabluk },
                  { id: 'Фургон', label: 'Фургон', img: carFurgon },
                  { id: 'Газель 1,5 т', label: 'Газель 1,5 т', img: carGazel },
                  { id: 'Фура 3 т', label: 'Фура 3 т', img: carFura3 },
                  { id: 'Фура 5 т', label: 'Фура 5 т', img: carFura5 }
                ].map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={
                      vehicleFilter === v.id ? 'filter-vehicle filter-vehicle--active' : 'filter-vehicle'
                    }
                    onClick={() =>
                      setVehicleFilter((prev) => (prev === v.id ? null : v.id))
                    }
                  >
                    <img src={v.img} alt={v.label} className="filter-vehicle-img" />
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h4>Тип груза</h4>
              <div className="filter-chips">
                {[
                  { id: 'regular', label: 'Обычный' },
                  { id: 'fragile', label: 'Хрупкий' },
                  { id: 'unknown', label: 'Не знаю' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={
                      cargoType === opt.id ? 'filter-chip filter-chip--active' : 'filter-chip'
                    }
                    onClick={() => setCargoType(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-actions">
              <button
                type="button"
                className="filter-apply"
                onClick={() => setFilterModalOpen(false)}
              >
                Применить
              </button>
              <button
                type="button"
                className="filter-reset"
                onClick={() => {
                  setSortBy('popular')
                  setVehicleFilter(null)
                  setCargoType('regular')
                  setSelectedDate('')
                }}
              >
                Сбросить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
      </div>
    </div>
  )
}

export default OnlineTable

