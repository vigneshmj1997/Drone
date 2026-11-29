/*
 * Site copy that customers rely on. Keep every claim here true for the business:
 * credentials, contact details and service descriptions are what people buy on.
 */

export const CONTACT = {
  email: 'hello@nekhbet.example',
  phone: '+00 000 000 000',
  phoneHref: 'tel:+000000000',
}

export const CREDENTIALS = [
  {
    icon: 'licence',
    title: 'DGCA-certified pilots',
    body: 'Every mission is flown by DGCA-licensed remote pilots.',
  },
  {
    icon: 'airspace',
    title: 'DigitalSky & NPNT compliant',
    body: 'Registered drones, with airspace permissions secured before each flight.',
  },
  {
    icon: 'insured',
    title: 'Insured operations',
    body: 'Third-party liability cover on every flight we fly.',
  },
  {
    icon: 'secure',
    title: 'Secure data, NDA-ready',
    body: 'Imagery shared only with your team, NDAs signed on request.',
  },
  {
    icon: 'report',
    title: 'Engineering-grade reports',
    body: 'Georeferenced findings rated by severity, ready for your O&M team.',
  },
]

export const SERVICES = [
  {
    title: 'Aerial Cinematography',
    body: 'Stabilised 6K footage for film, broadcast and brand campaigns, from sweeping establishing shots to tight FPV runs.',
    tags: ['6K RAW', 'FPV', 'Live feed'],
  },
  {
    title: 'Survey & Mapping',
    body: 'RTK-corrected photogrammetry and LiDAR that become orthomosaics, contour maps and point clouds your engineers trust.',
    tags: ['Orthomosaic', 'LiDAR', 'GIS-ready'],
  },
  {
    title: 'Infrastructure Inspection',
    body: 'Close-range visual inspection of towers, bridges, roofs and transmission lines, without scaffolding or shutdowns.',
    tags: ['Zoom 30×', 'Close range', 'Defect reports'],
  },
  {
    title: 'Precision Agriculture',
    body: 'Multispectral crop-health mapping and targeted spraying plans that put inputs only where the field needs them.',
    tags: ['NDVI', 'Multispectral', 'Spray plans'],
  },
  {
    title: 'Thermal Drone Inspection',
    body: 'Radiometric thermal imaging that finds heat loss, moisture ingress and electrical hotspots before they become failures.',
    tags: ['Radiometric', 'Hotspot detection', 'Heat maps'],
  },
  {
    title: 'Solar Plant Inspection',
    body: 'Fast, module-level thermal and visual scans of solar farms that pinpoint faulty cells, strings and soiling across every row.',
    tags: ['Module-level', 'Thermal + RGB', 'Fault mapping'],
  },
  {
    title: 'Wind Turbine Inspection',
    body: 'High-zoom imagery of every blade, tower and nacelle that finds erosion, cracks and lightning damage without rope access.',
    tags: ['Blade-by-blade', 'Zoom imagery', 'Repair priority'],
  },
  {
    title: 'Aerial Survey & Security',
    body: 'Perimeter patrols, site surveillance and rapid aerial surveys that give security teams eyes over every corner of a site.',
    tags: ['Perimeter patrol', 'Night vision', 'Live monitoring'],
  },
  {
    title: 'Construction Monitoring',
    body: 'Scheduled flights that track site progress, measure stockpiles and compare as-built work against plans week by week.',
    tags: ['Progress reports', 'Volumetrics', 'BIM overlay'],
  },
  {
    title: 'Industrial Inspection',
    body: 'Safe close-range inspection of chimneys, tanks, pipelines and plant structures, with no confined-space entry or downtime.',
    tags: ['Confined spaces', 'Corrosion checks', 'Asset reports'],
  },
]

export const SEVERITY = { critical: 'Critical', major: 'Major', minor: 'Minor', info: 'Insight', shot: 'Shot', output: 'Output' }

/*
 * Inspection Lab: one entry per simulated 3D site (scenes live in src/three/lab/scenes.jsx).
 * kind: 'thermal' recolours the scene as a thermal image, 'defect' and 'progress' highlight findings.
 */
export const INSPECTIONS = [
  {
    id: 'solar',
    tab: 'Solar plant',
    service: 'Solar Plant Inspection',
    kind: 'thermal',
    scan: 'Run thermal scan',
    title: 'Solar plant inspection',
    body: 'A drone covers a solar farm far faster than a ground crew, capturing radiometric thermal and high-resolution RGB of every module.',
    detects: ['Cell hotspots and cracked cells', 'Bypass-diode and string faults', 'Soiling, shading and vegetation', 'Broken glass and backsheet damage'],
    deliver: 'A georeferenced fault map and a module-by-module report your O&M team can act on.',
    nudge: 'This plant is simulated. Tell us your plant size and location and we’ll plan the same scan for yours.',
    findings: [
      {
        id: 's1',
        sev: 'critical',
        title: 'Cell hotspot · Row A, module 3',
        detail: 'Running 22 °C above the array mean. Typical of a cracked cell or failed solder joint: invisible to the eye, obvious in thermal.',
      },
      {
        id: 's2',
        sev: 'major',
        title: 'Module running hot · Row B, module 6',
        detail: 'The whole module is uniformly warm, consistent with a bypass-diode or junction-box fault. Flagged for IV-curve testing.',
      },
      {
        id: 's3',
        sev: 'minor',
        title: 'Soiling band · Row C, module 7',
        detail: 'Dust along the lower edge is trapping heat and cutting yield. Scheduled for cleaning in the report.',
      },
    ],
  },
  {
    id: 'security',
    tab: 'Security',
    service: 'Aerial Survey & Security',
    kind: 'thermal',
    scan: 'Run night thermal scan',
    title: 'Solar site security',
    body: 'Thermal drones patrol large sites at night and pick out people moving between panel rows, even in darkness where ordinary cameras see nothing.',
    detects: ['Intruders and trespassers', 'Fence breaches and damage', 'Vehicles on site after hours', 'Cable and panel theft attempts'],
    deliver: 'Live alerts with position and video, plus an incident report for every event.',
    nudge: 'This patrol is simulated. Tell us your site size and perimeter and we’ll plan night patrols for it.',
    findings: [
      {
        id: 'p1',
        sev: 'critical',
        title: 'Intruder detected · Between panel rows',
        detail: 'A human heat signature moving down the aisles. The drone locks on and keeps the person in frame while their position goes to the guard on duty.',
      },
      {
        id: 'p2',
        sev: 'major',
        title: 'Fence breach · North boundary',
        detail: 'A cut section of fence lines up with the intruder’s route. Logged with photos for the repair crew and the incident report.',
      },
      {
        id: 'p3',
        sev: 'info',
        title: 'Alert sent · Security cabin',
        detail: 'Live thermal video and the intruder’s position stream to the security desk, so guards head straight to the right aisle.',
      },
    ],
  },
  {
    id: 'wind',
    tab: 'Wind turbine',
    service: 'Wind Turbine Inspection',
    kind: 'defect',
    scan: 'Run defect scan',
    title: 'Wind turbine inspection',
    body: 'Close-range, high-zoom imagery of every blade, the tower and the nacelle, captured during a short stop with no rope-access team on the blades.',
    detects: ['Leading-edge erosion', 'Cracks and delamination', 'Lightning-strike damage', 'Tower and nacelle corrosion'],
    deliver: 'Blade-by-blade imagery with each defect located, measured and rated for repair priority.',
    nudge: 'This turbine is simulated. Send us your site and turbine count for a fixed-price inspection plan.',
    findings: [
      {
        id: 'w1',
        sev: 'critical',
        title: 'Lightning-strike damage · Blade C tip',
        detail: 'Burn marks around the tip receptor. Recommend a lightning-protection continuity test before restart.',
      },
      {
        id: 'w2',
        sev: 'major',
        title: 'Root-area crack · Blade A',
        detail: 'Hairline crack near the blade root, measured from close-range zoom imagery and logged by position for repair.',
      },
      {
        id: 'w3',
        sev: 'minor',
        title: 'Leading-edge erosion · Blade B',
        detail: 'Rain and dust have worn the leading edge near the tip. Early repair restores efficiency and stops it reaching the laminate.',
      },
    ],
  },
  {
    id: 'windfarm',
    tab: 'Wind farm',
    service: 'Aerial Survey & Security',
    kind: 'thermal',
    scan: 'Run night patrol',
    title: 'Wind farm surveillance',
    body: 'Night patrols cover the whole farm, watching every turbine, access road and transformer for intruders and overheating equipment.',
    detects: ['People and vehicles after hours', 'Overheating nacelles and gearboxes', 'Hot cable joints and transformers', 'Cable and copper theft attempts'],
    deliver: 'Live alerts to your control room with thermal video and GPS positions, plus a patrol report every morning.',
    nudge: 'This wind farm is simulated. Tell us how many turbines you run and we’ll plan patrols for your site.',
    findings: [
      {
        id: 'f1',
        sev: 'critical',
        title: 'Overheating nacelle · WTG-02',
        detail: 'Running far hotter than its neighbours, with the rotor stopped. Points to a gearbox or generator fault, flagged before it becomes a fire risk.',
      },
      {
        id: 'f2',
        sev: 'major',
        title: 'Person and vehicle · WTG-03 base',
        detail: 'Someone on foot circling the tower after hours, next to a pickup whose engine is still warm. Position sent live to security: a common pattern in cable theft.',
      },
      {
        id: 'f3',
        sev: 'minor',
        title: 'Hot cable joint · WTG-01 transformer',
        detail: 'One connection on the pad-mount transformer is running hot. Logged for the electrical team’s next visit.',
      },
    ],
  },
  {
    id: 'thermal',
    tab: 'Thermal',
    service: 'Thermal Drone Inspection',
    kind: 'thermal',
    scan: 'Run thermal scan',
    title: 'Thermal drone inspection',
    body: 'Radiometric thermal imaging of roofs, building envelopes and electrical assets reveals heat loss, moisture and overheating that a visual check misses.',
    detects: ['Hot electrical connections', 'Roof moisture and leaks', 'Heat loss through the envelope', 'Overheating HVAC and equipment'],
    deliver: 'Paired thermal and visual images for every finding, with temperatures and recommended actions.',
    nudge: 'This site is simulated. Tell us what you need scanned and we’ll reply with a plan and a fixed quote.',
    findings: [
      {
        id: 't1',
        sev: 'critical',
        title: 'Hot connector · Transformer bushing 2',
        detail: 'Running 34 °C hotter than the neighbouring phases. A loose or corroded joint, flagged before it trips the feeder.',
      },
      {
        id: 't2',
        sev: 'major',
        title: 'Trapped moisture · East roof',
        detail: 'Wet insulation holds heat after sunset and shows as a warm patch. Repairing now avoids a full roof replacement later.',
      },
      {
        id: 't3',
        sev: 'major',
        title: 'Overheating HVAC unit · Roof',
        detail: 'Condenser running far hotter than its twin. Likely a failing fan or a refrigerant issue.',
      },
      {
        id: 't4',
        sev: 'minor',
        title: 'Heat loss · Window, level 2',
        detail: 'A failed glazing seal is leaking conditioned air. Logged for the facilities team.',
      },
    ],
  },
  {
    id: 'construction',
    tab: 'Construction',
    service: 'Construction Monitoring',
    kind: 'progress',
    scan: 'Show progress overlay',
    title: 'Construction monitoring',
    body: 'Flights on a fixed schedule show exactly what changed on site, so owners, contractors and lenders all see the same picture.',
    detects: ['Progress against the schedule', 'Stockpile and cut-and-fill volumes', 'As-built against design', 'Site safety and logistics'],
    deliver: 'Orthomosaics, 3D models and a progress report after every flight, comparable week on week.',
    nudge: 'This site is simulated. Share your project location and timeline and we’ll schedule your first flight.',
    findings: [
      {
        id: 'c1',
        sev: 'major',
        title: 'Level 4 slab · 50% poured',
        detail: 'Two days behind this week’s plan. Formwork for the east half is in place and ready for the pour.',
      },
      {
        id: 'c2',
        sev: 'info',
        title: 'Stockpile A · ≈ 1,240 m³ of sand',
        detail: 'Measured from the 3D model, with no surveyor on the pile. Enough for roughly two more slab pours.',
      },
      {
        id: 'c3',
        sev: 'info',
        title: 'Levels 1–3 · Structure complete',
        detail: 'Columns and slabs match the design model. Ready to release the next stage payment.',
      },
    ],
  },
  {
    id: 'industrial',
    tab: 'Industrial',
    service: 'Industrial Inspection',
    kind: 'thermal',
    scan: 'Run thermal scan',
    title: 'Industrial inspection',
    body: 'Stacks, tanks and pipe racks inspected from the air while the plant keeps running, with no scaffolding and no confined-space entry.',
    detects: ['Refractory and lining failure', 'Damaged insulation on hot lines', 'Corrosion on tanks and structures', 'Tank product levels'],
    deliver: 'An asset-by-asset report with thermal evidence, close-up imagery and priority ratings.',
    nudge: 'This plant is simulated. List the assets you need inspected and we’ll reply with a plan and a fixed quote.',
    findings: [
      {
        id: 'i1',
        sev: 'critical',
        title: 'Refractory loss · Stack, mid-height',
        detail: 'A hot band on the stack shell points to failed internal lining. Caught from outside, with the plant running.',
      },
      {
        id: 'i2',
        sev: 'major',
        title: 'Damaged insulation · Steam line',
        detail: 'Heat is escaping through damaged lagging on the pipe rack. Repair saves energy and protects staff.',
      },
      {
        id: 'i3',
        sev: 'info',
        title: 'Product level · Tank T-01 at 58%',
        detail: 'The liquid level shows as a clean thermal line, confirmed without climbing or opening the tank.',
      },
    ],
  },
  {
    id: 'powerline',
    tab: 'Power line',
    service: 'Infrastructure Inspection',
    kind: 'defect',
    scan: 'Run defect scan',
    title: 'Transmission line inspection',
    body: 'Close-range zoom and 3D capture of towers, insulators and conductors along the whole line, with no climbing and no outage.',
    detects: ['Cracked and flashed insulators', 'Corrosion and missing bolts', 'Nests and foreign objects', 'Vegetation encroachment'],
    deliver: 'Tower-by-tower defect reports with zoom imagery and GPS positions, plus clearance measurements for every span.',
    nudge: 'This line is simulated. Tell us the route length and number of towers and we’ll scope the survey.',
    findings: [
      {
        id: 'l1',
        sev: 'critical',
        title: 'Cracked insulator · Tower 15, phase B',
        detail: 'Zoom imagery shows a crack in the insulator string. Flagged for replacement before it flashes over.',
      },
      {
        id: 'l2',
        sev: 'major',
        title: 'Bird nest on cross-arm · Tower 14',
        detail: 'Nesting material close to a live conductor is a fire and outage risk. Logged with photos for removal.',
      },
      {
        id: 'l3',
        sev: 'major',
        title: 'Vegetation encroachment · Span 14–15',
        detail: 'A tree is growing into the clearance zone under the line. Measured from the 3D model and added to the trimming plan.',
      },
    ],
  },
  {
    id: 'survey',
    tab: 'Survey & mapping',
    service: 'Survey & Mapping',
    kind: 'map',
    scan: 'Show elevation map',
    title: 'Survey & mapping',
    body: 'RTK-corrected flights on an automated grid turn thousands of overlapping photos into a measured model of your whole site.',
    detectsLabel: 'What we map',
    detects: ['Orthomosaics and 3D models', 'Contours and terrain models', 'Cut-and-fill volumes', 'GIS and CAD-ready exports'],
    deliver: 'Orthomosaic, elevation model, contours and volumes in the formats your engineers already use.',
    label: 'deliverables',
    nudge: 'This site is simulated. Share your site area and location and we’ll send a survey plan and fixed quote.',
    findings: [
      {
        id: 'm1',
        sev: 'output',
        title: 'Orthomosaic & elevation model · Whole site',
        detail: 'One georeferenced map and surface model of the entire site, tied to ground control points for survey accuracy.',
      },
      {
        id: 'm2',
        sev: 'output',
        title: 'Cut & fill · Pit A ≈ 3,800 m³',
        detail: 'Volume measured straight from the surface model, ready for earthworks planning and contractor billing.',
      },
      {
        id: 'm3',
        sev: 'output',
        title: 'Contours · 0.5 m interval',
        detail: 'Contour lines generated across the site and exported for CAD and GIS.',
      },
    ],
  },
  {
    id: 'agriculture',
    tab: 'Agriculture',
    service: 'Precision Agriculture',
    kind: 'ndvi',
    scan: 'Show NDVI health map',
    title: 'Precision agriculture',
    body: 'Multispectral flights measure crop health row by row, so water, fertiliser and spray go only where the field needs them.',
    detects: ['Water stress and irrigation faults', 'Pest and disease hotspots', 'Nutrient deficiency', 'Uneven germination'],
    deliver: 'NDVI health maps and variable-rate prescription files for your sprayer or spray drone.',
    nudge: 'This field is simulated. Share your acreage and crop and we’ll plan your first health survey.',
    findings: [
      {
        id: 'g1',
        sev: 'major',
        title: 'Water stress · North-east block',
        detail: 'Low NDVI in a ring around a blocked drip line. Fixing the irrigation now protects this block’s yield.',
      },
      {
        id: 'g2',
        sev: 'major',
        title: 'Pest pressure · West headland',
        detail: 'A tight patch of stressed plants spreading in from the field edge. Mapped for a targeted spray instead of treating the whole field.',
      },
      {
        id: 'g3',
        sev: 'info',
        title: 'Healthy canopy · Rest of the field',
        detail: 'Most of the field is growing evenly and needs no extra inputs. That’s where the savings come from.',
      },
    ],
  },
  {
    id: 'cinema',
    tab: 'Cinematography',
    service: 'Aerial Cinematography',
    kind: 'plan',
    scan: 'Show shot plan',
    title: 'Aerial cinematography',
    body: 'Tracking, reveal and establishing shots planned frame by frame, then flown by a licensed crew with a live feed to your director.',
    detectsLabel: 'What we shoot',
    detects: ['Tracking and chase shots', 'Reveals and establishing shots', 'FPV fly-throughs', 'Live broadcast feeds'],
    deliver: 'Stabilised 6K footage, graded or raw, plus a live feed on the day.',
    label: 'shots planned',
    nudge: 'This shoot is simulated. Tell us your location and dates and we’ll send a shot plan and a fixed quote.',
    findings: [
      {
        id: 'a1',
        sev: 'shot',
        title: 'Shot 1 · Low reveal behind the car',
        detail: 'Starts low behind the car and climbs to reveal the valley, timed to the light on the day.',
      },
      {
        id: 'a2',
        sev: 'shot',
        title: 'Shot 2 · Tracking run through the bends',
        detail: 'The drone holds a stabilised 6K frame alongside the car at speed, with a spotter and a live feed to the director.',
      },
      {
        id: 'a3',
        sev: 'shot',
        title: 'Shot 3 · Pull-back wide',
        detail: 'The drone eases back and up as the car exits frame, ending on a wide establishing shot.',
      },
    ],
  },
]

export const FAQS = [
  [
    'Do you need permission to fly over my site?',
    'We take care of it. Before every mission we check the airspace zone and secure the DigitalSky permissions required, so all you need to arrange is site access.',
  ],
  [
    'Does my plant need to shut down for an inspection?',
    'No. Solar thermal inspections are flown while the plant is generating, because many faults only show under load. Industrial and electrical assets are inspected live, from a safe distance.',
  ],
  [
    'What will I receive after the flight?',
    'A report with every finding located, photographed and rated by severity, plus the raw imagery, orthomosaics or 3D models your team needs, in formats that open in the tools you already use.',
  ],
  [
    'How do you work out the price?',
    'It depends on the site size, location and the deliverables you need. Send the details through the form and we reply with a fixed quote. There’s no obligation.',
  ],
  [
    'Can you fly regularly for progress monitoring?',
    'Yes. Construction and O&M clients book recurring weekly or monthly flights, so each report compares directly with the last one.',
  ],
  [
    'Is my site data kept confidential?',
    'Yes. Imagery is shared only with your team through secure links, and we sign NDAs on request.',
  ],
]
