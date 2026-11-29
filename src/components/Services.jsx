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
  {
    n: '05',
    title: 'Thermal Drone Inspection',
    body: 'Radiometric thermal imaging that finds heat loss, moisture ingress and electrical hotspots before they become failures.',
    tags: ['Radiometric', 'Hotspot detection', 'Heat maps'],
  },
  {
    n: '06',
    title: 'Solar Plant Inspection',
    body: 'Fast, panel-level thermal and visual scans of solar farms that pinpoint faulty cells, strings and soiling across every row.',
    tags: ['Panel-level', 'Thermal + RGB', 'Fault mapping'],
  },
  {
    n: '07',
    title: 'Aerial Survey & Security',
    body: 'Perimeter patrols, site surveillance and rapid aerial surveys that give security teams eyes over every corner of a site.',
    tags: ['Perimeter patrol', 'Night vision', 'Live monitoring'],
  },
  {
    n: '08',
    title: 'Construction Monitoring',
    body: 'Scheduled flights that track site progress, measure stockpiles and compare as-built work against plans week by week.',
    tags: ['Progress reports', 'Volumetrics', 'BIM overlay'],
  },
  {
    n: '09',
    title: 'Industrial Inspection',
    body: 'Safe close-range inspection of chimneys, tanks, pipelines and plant structures, with no confined-space entry or downtime.',
    tags: ['Confined spaces', 'Corrosion checks', 'Asset reports'],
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
