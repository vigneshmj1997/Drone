const STEPS = [
  ['Brief', 'Tell us the site, the deliverable and the deadline. We reply with a scoped plan and fixed quote.'],
  ['Plan & permit', 'Airspace checks, risk assessment and authorisations are handled before a propeller turns.'],
  ['Fly', 'Licensed crews run automated grid or cinematic flights with live monitoring and redundant capture.'],
  ['Deliver', 'Edited footage, maps or inspection reports land in your inbox, processed and ready to use.'],
]

export default function Process() {
  return (
    <section className="section process" id="process" data-stage>
      <div className="container split split--right">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">Process</p>
            <h2>
              Brief to
              <br />
              deliverable.
            </h2>
          </header>
          <ol className="steps">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="step reveal" style={{ '--d': `${i * 90}ms` }}>
                <span className="step__n mono">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
