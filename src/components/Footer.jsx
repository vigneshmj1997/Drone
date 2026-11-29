import { asset } from '../asset.js'
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <img src={asset('/assets/logo.png')} alt="NEKHBET Aerial Solution" className="footer__logo" />
        <div className="footer__cols">
          <div>
            <p className="mono">Explore</p>
            <a href="#services">Capabilities</a>
            <a href="#engineering">Engineering</a>
            <a href="#hangar">Hangar</a>
            <a href="#process">Process</a>
          </div>
          <div>
            <p className="mono">Contact</p>
            <a href="mailto:hello@nekhbet.example">hello@nekhbet.example</a>
            <a href="tel:+000000000">+00 000 000 000</a>
            <span>Licensed & insured operator</span>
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
