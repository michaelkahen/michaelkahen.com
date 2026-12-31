// Review excerpts use the existing project catalog, homepage and article copy.
const projects = [
  {
    slug: 'ninety-union', name: 'Ninety Union', type: 'E-commerce platform',
    summary: 'Built a Next.js storefront, Medusa commerce backend, and creator portal. Migrated 9,445 product variants from Squarespace.',
    description: 'I built and launched a multi-brand footwear store with a commerce Admin and creator portal.',
    tags: 'Next.js · Medusa · PostgreSQL · Stripe',
    title: 'Ninety Union e-commerce platform',
    intro: 'I built and launched a commerce platform for four footwear and accessories labels. It includes a customer storefront, a commerce dashboard for staff, and a self-service portal for creators. I moved the catalog and order history from Squarespace while keeping existing product links working.',
    specs: [
      ['Storefront', 'Catalog search, customer accounts, and Stripe checkout'],
      ['Creators', 'Applications, promotion codes, and commissions'],
      ['Migration', '9,445 variants reconciled, with historical orders and URLs preserved']
    ],
    action: 'Visit live site', href: 'https://ninetyunion.com/'
  },
  {
    slug: 'orders-process', name: 'Orders Process', type: 'Warehouse automation',
    summary: 'Built a Python and Supabase tool that turns order exports into warehouse pick sheets and verifies shoe UPCs and shipping labels.',
    description: 'I automated pick-sheet preparation and built a barcode workflow to verify each shipment.',
    tags: 'Python · Streamlit · Supabase · Barcodes',
    title: 'Orders Process warehouse automation',
    intro: 'I built a warehouse tool that turns Pavo order exports and shipment tracking files into print-ready pick sheets. Staff scan the printed page, a shoe box, and its shipping label to verify the right pair is going out on the right order.',
    specs: [
      ['Inputs', 'Pavo orders, OMS UPC catalog, and tracking CSVs'],
      ['Outputs', 'Duplex PDFs with page QR codes and optional Excel'],
      ['Supabase', 'Page lookup for checking each shoe UPC and shipping label']
    ]
  },
  {
    slug: 'ascii-ecosystem', name: 'Biosphere Unit', type: 'Autonomous ecosystem',
    summary: 'Watch autonomous wildlife seek food, hunt, reproduce, and inherit traits in a procedural world. My Biosphere Unit combines fixed-step agent behavior with responsive Canvas 2D rendering.',
    description: 'I built a real-time autonomous ASCII ecosystem with procedural terrain, evolving wildlife, weather, resources, and live population telemetry.',
    tags: 'JavaScript · Canvas 2D · Agent Simulation · Procedural Generation',
    title: 'ASCII ecosystem simulation',
    intro: 'I built Biosphere Unit as an autonomous ecosystem simulation in JavaScript. Watch ASCII wildlife find food, avoid threats, hunt, and reproduce in a procedural world, with Canvas 2D rendering and live population telemetry.',
    specs: [
      ['Simulation', 'Fixed-step agents with energy, aging, reproduction, inheritance, and mutation'],
      ['Behavior', 'Wandering, seeking, fleeing, separation, hunting, and habitat boundaries'],
      ['World', 'Procedural terrain, lake, structures, vegetation, resources, and weather'],
      ['Rendering', 'Animated ASCII wildlife on a cached, responsive Canvas 2D scene']
    ],
    action: 'Launch', href: 'https://michaelkahen.com/#ecosystem', source: 'ecosystem'
  },
  {
    slug: 'risc-v-pipeline-simulator', name: 'RISC-V Pipeline Lab', type: 'Cycle-level CPU debugger',
    summary: 'Write RV32I assembly and step through a five-stage CPU pipeline. My RISC-V Pipeline Lab exposes forwarding, load-use stalls, branch prediction, data-cache timing, and register changes.',
    description: 'I built an interactive cycle-level CPU debugger with editable assembly, visible hazards, branch prediction, cache timing, and differential verification.',
    tags: 'JavaScript · RISC-V · CPU Architecture · Verification',
    title: 'RISC-V pipeline simulator',
    intro: 'I built RISC-V Pipeline Lab to make CPU execution visible. Write RV32I assembly, step through a five-stage pipeline, and inspect forwarding, stalls, branch prediction, cache timing, registers, and memory in the browser.',
    specs: [
      ['Pipeline', 'IF / ID / EX / MEM / WB with forwarding, stalls, and flushes'],
      ['Toolchain', 'Two-pass assembler with real RV32I machine-code encoding'],
      ['Performance', 'Adaptive branch predictor, direct-mapped cache, and CPI telemetry'],
      ['Verification', 'Deterministic tests against an independent sequential reference model']
    ],
    action: 'Launch', href: 'https://michaelkahen.com/#cpu', source: 'cpu'
  }
];

const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 16 16 4M4 4h12v12"/></svg>';
const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`;
const pdf = '../../assets/documents/Michael_Kahen_Resume.pdf?v=20261112';
const resume = link(pdf, 'Resume');
const profiles = link('https://github.com/michaelkahen', 'GitHub') + link('https://www.linkedin.com/in/michaelkahen/', 'LinkedIn');
const email = '<a href="mailto:michael@michaelkahen.com">michael@michaelkahen.com</a>';
const social = `<div class="links">${profiles}</div>`;
const school = '<p class="school">Stony Brook University <span>Class of 2025</span></p>';
const role = '<p class="role">Computer Engineer</p>';
const tagline = '<p class="tag">I build software, developer tools, and automations.</p>';
const h1 = '<h1>Michael <em>Kahen</em></h1>';
const contact = '<a href="#contact">Contact</a>';
const nav = `<nav aria-label="Portfolio"><a href="#projects">Projects</a>${resume}${contact}</nav>`;
const footer = `<footer id="contact" tabindex="-1">
  <div><h2>Let’s connect</h2><p>Have a project in mind, a role to discuss, or a question about my work? Send me an email. You can also find me on GitHub and LinkedIn.</p></div>
  <div>${email}${social}<div class="links">${resume}<a href="${pdf}" download="Michael_Kahen_Resume.pdf">Download PDF ↓</a></div></div>
</footer>`;

function masthead(style) {
  return `<header class="mast"><a href="#${style}" class="mark" aria-label="Michael Kahen home">${mark(style)}</a>${nav}</header>`;
}

function catalog(style) {
  const entries = projects.map((p, i) => {
    const number = `<span class="number">0${i+1}</span>`;
    const title = `<h3>${p.name}</h3>`;
    const type = `<span class="type">${p.type}</span>`;
    const art = () => `<div class="art">${illustration(i,style)}</div>`;
    const contents = {
      draft: () => `${number}${art()}<div>${title}${type}</div><p>${p.summary}</p>`,
      field: () => `<div class="folio">${number}${type}</div>${title}<p>${p.summary}</p>`,
      signal: () => `${number}<div>${title}<p>${p.description}</p><span class="tools">${p.tags}</span></div>`,
      gallery: () => `${art()}<div>${title}${type}</div>`,
      index: () => `${title}<span class="leader"></span>${type}`
    };
    return `<a class="entry" href="#${style}/${p.slug}">${contents[style]()}${arrow}</a>`;
  });
  return `<section id="projects" tabindex="-1">
    <h2>My Projects</h2><div class="items">${entries.join('')}</div>
  </section>`;
}

function homepage(style) {
  const work = catalog(style);
  const layouts = {
    draft: () => `${masthead(style)}
      <div class="intro"><div>${role}${h1}${tagline}${school}${social}</div>${processor()}</div>${work}`,
    field: () => `${masthead(style)}
      <div class="intro"><div class="landscape">${terrain()}</div>${role}${h1}${tagline}${school}${social}</div>${work}`,
    signal: () => `<div class="spread">
      <div class="profile"><div class="brand">${mark(style)}</div>
        ${h1}${role}${tagline}${school}
        <div class="links">${resume}${contact}</div>${wave()}${social}
      </div>${work}</div>`,
    gallery: () => `${masthead(style)}
      <div class="intro"><div>${h1}${role}</div><div>${tagline}${school}${social}</div></div>${work}`,
    index: () => `<div class="intro">${computer()}${h1}${role}
      <p class="bio">I'm Michael Kahen, a computer engineer and Stony Brook University Class of 2025 graduate. I build software, developer tools, and automations. My projects span e-commerce, warehouse operations, computer architecture, and autonomous simulation.</p>
      <div class="links">${resume}${profiles}${contact}</div></div>${work}`
  };
  return layouts[style]() + footer;
}

function detail(style, project) {
  const i = projects.indexOf(project);
  const artwork = style === 'gallery' || style === 'draft' ? `<div class="art">${illustration(i,style)}</div>` : '';
  const url = 'https://michaelkahen.com/projects/' + project.slug + '/';
  return `<article>
    <header class="mast"><a href="#${style}/projects">← All projects</a><a href="#${style}">Michael Kahen</a></header>
    <div class="article-top">
      <div><p class="role">${i < 2 ? 'Case study' : 'Project guide'}</p>
      <h1>${project.title.replace("e-commerce","e&#8209;commerce")}</h1><p>${project.intro}</p>
      <div class="tools">${project.tags}</div></div>${artwork}
    </div>
    <div class="links">
      ${link(url, i < 2 ? 'Read case study' : 'Read the project guide')}
      ${project.href ? link(project.href, project.action) : ''}
      ${project.source ? link('https://github.com/michaelkahen/michaelkahen.com/blob/main/assets/js/'+project.source+'.js','View Source') : ''}
    </div>
    <dl>${project.specs.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
  </article>${footer}`;
}

const concept = document.querySelector('#concept');
const tabs = [...document.querySelectorAll('.review a')];
const phone = document.querySelector('#phone');
function render() {
  const [id, page] = location.hash.slice(1).split('/');
  const style = tabs.some(tab => tab.hash.split('/')[0] === '#' + id) ? id : 'draft';
  const project = projects.find(p => p.slug === page);
  for (const tab of tabs) {
    const base = tab.hash.split('/')[0];
    tab.href = base + (project ? '/' + project.slug : '');
    if (base === '#' + style) {
      tab.setAttribute('aria-current', 'page');
      tab.scrollIntoView({block:'nearest', inline:'nearest'});
    } else tab.removeAttribute('aria-current');
  }
  concept.className = style;
  concept.innerHTML = project ? detail(style, project) : homepage(style);
  document.title = (project?.name || 'Michael Kahen') + ' — ' + document.querySelector('.review [aria-current]').textContent;
  concept.focus({preventScroll:true});
  window.scrollTo(0,0);
  if (page === 'projects') document.querySelector('#projects').scrollIntoView();
}
phone.addEventListener('click', () => {
  phone.setAttribute('aria-pressed', document.body.classList.toggle('phone'));
  window.scrollTo(0,0);
});
document.querySelector('.review').addEventListener('click', event => {
  if (event.target.closest('a')?.hash === location.hash) window.scrollTo(0,0);
});
concept.addEventListener('click', event => {
  const hash = event.target.closest('a')?.getAttribute('href');
  if (hash === '#projects' || hash === '#contact') {
    event.preventDefault();
    document.querySelector(hash).focus({preventScroll:true});
    document.querySelector(hash).scrollIntoView();
  }
});
window.addEventListener('hashchange',render);
render();
