import './DeliverySection.css'

import yamrket from '../assets/image/delivery/yamrket.svg'
import lamoda from '../assets/image/delivery/lamoda.svg'
import megam from '../assets/image/delivery/sbermega.svg'
import magnit from '../assets/image/delivery/magnit.svg'
import detmir from '../assets/image/delivery/detmir.svg'

const partnerLogos = [
  { src: yamrket, name: 'Яндекс Маркет' },
  { src: lamoda, name: 'Lamoda' },
  { src: megam, name: 'СберМегаМаркет' },
  { src: magnit, name: 'Магнит маркет' },
  { src: detmir, name: 'Детский мир' },
];

const doubleLogos = [...partnerLogos, ...partnerLogos];




function DeliverySection({ title, subtitle, text_align='center' }) {
  return (
    <section className="delivery-section">
      <div className="container">
        <div className="delivery-section-text" style={{ alignItems: text_align }}>
            <div className="delivery-title" >{title}</div>
            <div className="delivery-subtitle" >{subtitle}</div>
        </div>
        <div className="delivery-band">
          <div className="delivery-track">
            {doubleLogos.map((item, i) => (
              <div key={i} className="delivery-logo">
                <img src={item.src} alt={item.name} />
                <span className="delivery-logo-name">{item.name}</span>
              </div>
            ))}
            {doubleLogos.map((item, i) => (
              <div key={i} className="delivery-logo">
                <img src={item.src} alt={item.name} />
                <span className="delivery-logo-name">{item.name}</span>
              </div>
            ))}

            {/* {doubleLogos.map((logo, i) => (
              <div key={i} className="delivery-logo">
                <img src={logo} alt="" />
                
              </div>
            ))}

            {[...partnerLogos, ...partnerLogos].map((logo, i) => (
              <div key={i} className="delivery-logo">
                <img src={logo} alt="" />
              </div>
            ))} */}
          </div>
        </div>
      </div>
    </section>
    )
}

export default DeliverySection