const SERVICES = [
  {
    n: '01',
    title: 'Aerial Cinematography',
    body: 'Stabilised 6K footage for film, broadcast and brand campaigns, from sweeping establishing shots to tight FPV runs.',
    tags: ['6K RAW', 'FPV', 'Live feed'],
  },
  {
    n: '02',
    title: 'Survey & Mapping',
    body: 'RTK-corrected photogrammetry and LiDAR that become orthomosaics, contour maps and point clouds your engineers trust.',
    tags: ['Orthomosaic', 'LiDAR', 'GIS-ready'],
  },
  {
    n: '03',
    title: 'Infrastructure Inspection',
    body: 'Close-range visual and thermal inspection of towers, roofs, bridges and solar arrays without scaffolding or shutdowns.',
    tags: ['Thermal', 'Zoom 30×', 'Defect reports'],
  },
  {
    n: '04',
    title: 'Precision Agriculture',
    body: 'Multispectral crop-health mapping and targeted spraying plans that put inputs only where the field needs them.',
    tags: ['NDVI', 'Multispectral', 'Spray plans'],
  },
]

export default function Services() {
  return (
    <section className="section services" id="services" data-stage>
      <div className="container split split--right">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">Capabilities</p>
            <h2>
              One fleet.
              <br />
              Every angle.
            </h2>
            <p className="section__lede">
              Each mission is planned, permitted and flown by licensed pilots, then delivered in the format your team
              already works with.
            </p>
          </header>
          <div className="cards">
            {SERVICES.map((s, i) => (
              <article key={s.n} className="card reveal" style={{ '--d': `${i * 80}ms` }}>
                <span className="card__n mono">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <ul className="tags">
                  {s.tags.map((t) => (
                    <li key={t} className="mono">
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
