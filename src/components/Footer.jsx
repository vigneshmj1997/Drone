import { asset } from '../asset.js'
import { CONTACT } from '../content.js'
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <img src={asset('/assets/logo.png')} alt="NEKHBET Aerial Solution" className="footer__logo" />
        <div className="footer__cols">
          <div>
            <p className="mono">Explore</p>
            <a href="#services">Capabilities</a>
            <a href="#inspections">Inspection lab</a>
            <a href="#engineering">Engineering</a>
            <a href="#process">Process</a>
            <a href="#faq">FAQ</a>
          </div>
          <div>
            <p className="mono">Contact</p>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            <a href="#contact">Request a quote</a>
            <span>DGCA-certified · Insured operator</span>
          </div>
        </div>
      </div>
      <div className="footer__bar">
        <div className="container">
          <span>© {new Date().getFullYear()} NEKHBET Aerial Solution</span>
          <a href="#top" className="mono">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
