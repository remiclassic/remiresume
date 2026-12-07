// Builds one prospect page per pitches/<slug>.json into for/<slug>.html.
// Usage: node tools/build-pitches.mjs            (all)
//        node tools/build-pitches.mjs <slug>...  (only those)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'pitches');
const OUT = path.join(ROOT, 'for');
const SITE = 'https://remiclassic.github.io/remiresume/';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function validate(p, slug) {
  const errors = [];
  const need = (cond, msg) => { if (!cond) errors.push(msg); };
  const text = (v, name, min, max) => need(typeof v === 'string' && v.trim().length >= min && v.length <= max, `${name}: text of ${min}-${max} characters required (got ${typeof v === 'string' ? v.length : typeof v})`);
  const file = (v, name) => need(typeof v === 'string' && !/^(https?:)?\/\//.test(v) && fs.existsSync(path.join(ROOT, v.split(/[?#]/)[0])), `${name}: file not found in the site: ${v}`);
  const media = (m, name) => {
    need(m && (m.type === 'video' || m.type === 'image'), `${name}.type must be "video" or "image"`);
    if (!m) return;
    file(m.src, `${name}.src`);
    if (m.type === 'video') { need(/\.mp4$/.test(m.src || ''), `${name}.src must be an .mp4`); file(m.poster, `${name}.poster`); }
    else need(/\.(webp|png|jpe?g)$/.test(m.src || ''), `${name}.src must be an image`);
    text(m.alt, `${name}.alt`, 8, 160);
    text(m.caption, `${name}.caption`, 8, 180);
  };
  const link = (l, name) => {
    text(l && l.label, `${name}.label`, 3, 60);
    if (l && /^https:\/\//.test(l.href || '')) return;
    file(l && l.href, `${name}.href`);
  };

  need(p.slug === slug, `slug must equal the file name (${slug})`);
  text(p.company, 'company', 2, 60);
  text(p.industry, 'industry', 3, 40);
  text(p.metaDescription, 'metaDescription', 60, 170);
  text(p.hero?.headline, 'hero.headline', 10, 60);
  text(p.hero?.headlineAccent, 'hero.headlineAccent', 4, 40);
  text(p.hero?.intro, 'hero.intro', 120, 420);
  media(p.hero?.media, 'hero.media');
  need(Array.isArray(p.context) && p.context.length === 3, 'context: exactly 3 items');
  (p.context || []).forEach((c, i) => { text(c.title, `context[${i}].title`, 4, 40); text(c.text, `context[${i}].text`, 60, 300); });
  text(p.examplesTitle, 'examplesTitle', 15, 90);
  text(p.examplesIntro, 'examplesIntro', 60, 320);
  need(Array.isArray(p.examples) && p.examples.length >= 3 && p.examples.length <= 5, 'examples: 3 to 5 items');
  (p.examples || []).forEach((e, i) => {
    text(e.eyebrow, `examples[${i}].eyebrow`, 4, 60);
    text(e.title, `examples[${i}].title`, 6, 80);
    text(e.relevance, `examples[${i}].relevance`, 40, 260);
    text(e.body, `examples[${i}].body`, 80, 520);
    need(Array.isArray(e.points) && e.points.length >= 2 && e.points.length <= 4, `examples[${i}].points: 2 to 4 items`);
    (e.points || []).forEach((pt, j) => text(pt, `examples[${i}].points[${j}]`, 15, 200));
    media(e.media, `examples[${i}].media`);
    if (e.link) link(e.link, `examples[${i}].link`);
  });
  text(p.offer?.title, 'offer.title', 15, 90);
  text(p.offer?.intro, 'offer.intro', 60, 320);
  need(Array.isArray(p.offer?.items) && p.offer.items.length === 3, 'offer.items: exactly 3 items');
  (p.offer?.items || []).forEach((o, i) => { text(o.title, `offer.items[${i}].title`, 4, 50); text(o.text, `offer.items[${i}].text`, 60, 320); });
  text(p.plan?.title, 'plan.title', 10, 70);
  need(Array.isArray(p.plan?.steps) && p.plan.steps.length === 3, 'plan.steps: exactly 3 items');
  (p.plan?.steps || []).forEach((s, i) => { text(s.title, `plan.steps[${i}].title`, 4, 60); text(s.text, `plan.steps[${i}].text`, 40, 260); });
  text(p.cta?.title, 'cta.title', 10, 80);
  text(p.cta?.text, 'cta.text', 60, 360);

  const all = JSON.stringify(p);
  need(!/[—–]/.test(all), 'no em or en dashes: use commas, colons or full stops');
  need(!/<[a-z/]/i.test(all), 'no HTML in the content: plain text only');
  return errors;
}

const mediaHtml = (m, cls) => m.type === 'video'
  ? `<figure class="${cls}"><video controls muted loop playsinline preload="none" poster="${esc(m.poster)}" aria-label="${esc(m.alt)}"><source src="${esc(m.src)}" type="video/mp4"><a href="${esc(m.src)}">${esc(m.alt)}</a></video><figcaption>${esc(m.caption)} · Press play to load</figcaption></figure>`
  : `<figure class="${cls}"><a href="${esc(m.src)}" target="_blank" rel="noopener"><img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy"></a><figcaption>${esc(m.caption)}</figcaption></figure>`;

const linkHtml = l => /^https:/.test(l.href)
  ? `<a class="pt-link" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`
  : `<a class="pt-link" href="${esc(l.href)}">${esc(l.label)} ↗</a>`;

function render(p) {
  const self = `for/${p.slug}.html`;
  const title = `For ${p.company} | Remi Couture, UX/UI design and build`;
  const ogImage = SITE + (p.hero.media.type === 'video' ? p.hero.media.poster : p.hero.media.src);
  return `<!doctype html>
<html lang="en">
<head>
<base href="../">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<link rel="icon" href="favicon.ico?v=sloth1" sizes="any">
<link rel="icon" type="image/svg+xml" href="favicon.svg?v=sloth1">
<link rel="apple-touch-icon" href="apple-touch-icon.png?v=sloth1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.metaDescription)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(p.metaDescription)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${self}">
<meta property="og:image" content="${esc(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="resume.css?v=20260922-career">
<link rel="stylesheet" href="portfolio-hub.css?v=training-video2">
<link rel="stylesheet" href="pitch.css?v=1">
<link rel="stylesheet" href="contact-reveal.css?v=1"><script src="contact-reveal.js?v=1" defer></script>
</head>
<body class="pt">
<a class="skip-link" href="${self}#main">Skip to content</a>
<nav class="site-nav" aria-label="Primary navigation"><a class="wordmark" href="index.html">remi couture<span aria-hidden="true">✳</span></a><div class="nav-links"><a href="portfolio.html">Portfolio</a><a href="services.html">Services</a><button type="button" data-reveal-email>Reveal email ↗</button></div></nav>
<header class="pt-stage"><div class="pt-stage-inner">
<div class="pt-hero-copy">
<p class="eyebrow">PREPARED FOR ${esc(p.company.toUpperCase())} / ${esc(p.industry.toUpperCase())}</p>
<h1>${esc(p.hero.headline)} <span>${esc(p.hero.headlineAccent)}</span></h1>
<p class="pt-lead">${esc(p.hero.intro)}</p>
<div class="pt-actions"><button class="button button-primary" type="button" data-reveal-email>Start a conversation ↗</button><a class="button" href="${self}#work">See the work ↓</a></div>
<p class="pt-byline">Remi Couture · UX/UI designer who also builds · 20 years in games and products · Greater Montreal, working remotely</p>
</div>
${mediaHtml(p.hero.media, 'pt-hero-media')}
</div></header>
<main class="hub" id="main">
<section class="pt-facts" aria-label="Context">
${p.context.map(c => `<div><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p></div>`).join('\n')}
</section>

<section class="pt-block" id="work" aria-labelledby="work-title">
<div class="pt-head"><div><p class="eyebrow">WORK EXAMPLES / CHOSEN FOR ${esc(p.company.toUpperCase())}</p><h2 id="work-title">${esc(p.examplesTitle)}</h2></div><p>${esc(p.examplesIntro)}</p></div>
${p.examples.map((e, i) => `<article class="pt-row${i % 2 ? ' pt-flip' : ''}">
${mediaHtml(e.media, 'pt-row-media')}
<div class="pt-row-copy">
<p class="eyebrow">${String(i + 1).padStart(2, '0')} / ${esc(e.eyebrow.toUpperCase())}</p>
<h3>${esc(e.title)}</h3>
<p class="pt-why"><b>Why it matters here:</b> ${esc(e.relevance)}</p>
<p>${esc(e.body)}</p>
<ul>${e.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>
${e.link ? linkHtml(e.link) : ''}
</div>
</article>`).join('\n')}
</section>

<section class="pt-block" id="offer" aria-labelledby="offer-title">
<div class="pt-head"><div><p class="eyebrow">WHAT I CAN OFFER</p><h2 id="offer-title">${esc(p.offer.title)}</h2></div><p>${esc(p.offer.intro)}</p></div>
<div class="pt-cards">
${p.offer.items.map(o => `<article><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></article>`).join('\n')}
</div>
<div class="pt-plan">
<div><p class="eyebrow">HOW WE COULD START</p><h3>${esc(p.plan.title)}</h3></div>
<ol>${p.plan.steps.map(s => `<li><b>${esc(s.title)}</b><span>${esc(s.text)}</span></li>`).join('')}</ol>
</div>
</section>

<section class="pt-block" id="about" aria-labelledby="about-title">
<div class="pt-head"><div><p class="eyebrow">WHO YOU WOULD WORK WITH</p><h2 id="about-title">One senior designer. Design through build.</h2></div><p>I own the interface from the first flow to the last widget: UX, UI art, motion, and the implementation in engine or in code. You get one accountable person, working in your repository and your sprints.</p></div>
<div class="pt-stats">
<div><b>20 years</b><span>in game UI, UX and product design, since Club Penguin in 2006</span></div>
<div><b>40+ shipped</b><span>games and apps across PC, console, mobile, VR and web</span></div>
<div><b>9 studios</b><span>directed at once as UX Director at AppLovin</span></div>
<div><b>5 runtimes</b><span>Unreal, Unity, Godot, PlayCanvas and web</span></div>
</div>
<div class="pt-about">
<div><h3>Background</h3><p>Studio roles at Piranha Games (MechWarrior 5), Offworld, Phoenix Labs, Frima Studio and AppLovin. Agency work for Riot Games, Sony, Tencent, Universal Studios, Hasbro and Twitch. Consulting for enterprise and government training simulation clients since 2025.</p><a href="index.html#experience">See my full experience ↗</a></div>
<div><h3>How I work</h3><p>Daily with engineers and producers, early with subject experts, and in code when a prototype answers the question faster than a meeting. Design files, components and source are handed over clean.</p><a href="services.html">See services and process ↗</a></div>
<div><h3>What people say</h3><p>Eleven recommendations from managers, clients and teammates are public on LinkedIn, and my UX work is available as a deck.</p><a href="https://www.linkedin.com/in/remicouture/details/recommendations/" target="_blank" rel="noopener">Read the recommendations ↗</a></div>
</div>
</section>

<section class="pt-contact" aria-labelledby="cta-title"><h2 id="cta-title">${esc(p.cta.title)}</h2><p>${esc(p.cta.text)}</p>
<div class="pt-actions"><button class="button button-primary" type="button" data-reveal-email>Email me ↗</button><a class="button" href="https://www.linkedin.com/in/remicouture/" target="_blank" rel="noopener">Connect on LinkedIn ↗</a><a class="button" href="presentations/remi-couture-ux-work-short.pdf" target="_blank" rel="noopener">UX deck (PDF) ↗</a><a class="button" href="index.html">Résumé ↗</a></div>
</section>
<footer class="pt-foot"><p>This page was prepared by Remi Couture as an independent proposal for the team at ${esc(p.company)}. It is not affiliated with or endorsed by ${esc(p.company)}; company and product names belong to their owners. The examples are my own games, prototypes and credited studio work, shown with sample content.</p></footer>
</main>
</body></html>
`;
}

const only = process.argv.slice(2);
const files = fs.readdirSync(SRC).filter(f => f.endsWith('.json')).filter(f => !only.length || only.includes(f.replace(/\.json$/, '')));
if (!files.length) { console.error('No matching pitches/*.json files'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
let failed = 0;
for (const f of files.sort()) {
  const slug = f.replace(/\.json$/, '');
  let p;
  try { p = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8')); }
  catch (e) { console.error(`FAIL ${slug}: invalid JSON: ${e.message}`); failed++; continue; }
  const errors = validate(p, slug);
  if (errors.length) { console.error(`FAIL ${slug}:\n  - ${errors.join('\n  - ')}`); failed++; continue; }
  fs.writeFileSync(path.join(OUT, `${slug}.html`), render(p));
  console.log(`ok   for/${slug}.html`);
}
process.exit(failed ? 1 : 0);
