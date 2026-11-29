import { CREDENTIALS } from '../content.js'

const ICONS = {
  licence: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2M14.5 10H18M14.5 13.5H17" />
    </>
  ),
  airspace: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  insured: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  secure: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" />
    </>
  ),
  report: (
    <>
      <path d="M7 3h7l5 5v13H7z" />
      <path d="M14 3v5h5M10 13h6M10 17h4" />
    </>
  ),
}

export default function Credentials() {
  return (
    <section className="creds" aria-label="Credentials">
      <ul className="container creds__grid">
        {CREDENTIALS.map((c, i) => (
          <li key={c.title} className="cred reveal" style={{ '--d': `${i * 70}ms` }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {ICONS[c.icon]}
            </svg>
            <div>
              <strong>{c.title}</strong>
              <span>{c.body}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
