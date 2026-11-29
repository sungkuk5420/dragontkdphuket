/* 언어별 페이지 사전 렌더링 — site/index.html(태국어) · site/en/index.html · site/ko/index.html · site/sitemap.xml
 *
 * 왜: 화면의 지점·시간표·코치진과 영어·한국어 문구는 스크립트가 그린다. 검색엔진의 첫 수집과 AI 크롤러 대부분은
 * 스크립트를 돌리지 않아 그 내용을 못 보고, 언어가 ?lang= 로만 갈려 있으면 영어·한국어 페이지가 따로 색인되지 않는다.
 * 그래서 언어마다 주소를 나누고(/ · /en/ · /ko/) 실제 글자가 들어 있는 HTML 을 미리 만든다.
 *
 * 원본은 site/index.html 하나다(태국어 문구는 여기서 고친다).
 *   - <!--ssr:이름--> … <!--/ssr:이름--> 사이는 이 스크립트가 채우는 자리다. 손으로 고치지 않는다.
 *     채우는 조각은 화면과 같은 코드(site/render.js)로 만든다 — 스크립트가 뜬 뒤에도 같은 모양이라 깜빡임이 없다.
 *   - 태국어: index.html 의 그 자리만 채워 제자리에 다시 쓴다(여러 번 돌려도 결과가 같다).
 *   - 영어·한국어: data-i18n 글자를 data.js 사전으로 바꾸고, 상대경로에 ../ 를 붙이고, <head> 를 그 언어로 바꾼다.
 *     site/en/, site/ko/ 는 생성물이다. 고칠 것은 index.html · data.js · content/*.json 이다.
 *
 * 문구·지점·시간표·코치진을 고친 뒤에는 이 스크립트를 다시 돌려 함께 커밋한다(배포는 site/ 를 그대로 올린다).
 * 실행: node scripts/build-pages.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const read = (rel) => readFileSync(path.join(site, rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));

/* data.js · render.js 는 브라우저용(window.*)이라 가짜 window 로 읽는다. data.js 끝의 fetch 로더는 쓰지 않는다. */
const win = {};
const ctx = { window: win, fetch: () => new Promise(() => {}) };
vm.runInNewContext(read('data.js'), ctx);
vm.runInNewContext(read('render.js'), ctx);
const social = readJson('content/social.json');
const D = Object.assign(win.DGT, {
  branches: readJson('content/branches.json').branches,
  team: readJson('content/team.json'),
  contact: readJson('content/contact.json'),
  instagram: social.instagram,
  reels: social.reels,
});

const BASE = 'th';
const LANGS = [
  { code: 'th', dir: '', ogLocale: 'th_TH' },
  { code: 'en', dir: 'en/', ogLocale: 'en_US' },
  { code: 'ko', dir: 'ko/', ogLocale: 'ko_KR' },
];
const siteUrl = D.siteUrl; // 끝에 / 가 있다
if (!/^https:\/\/.+\/$/.test(siteUrl)) throw new Error(`data.js siteUrl 이 https://…/ 꼴이 아니다: ${siteUrl}`);
const pageUrl = (l) => siteUrl + l.dir;
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const intlTel = (n) => '+66' + n.replace(/^0/, '');

/* 한 번만 나와야 하는 자리를 바꾼다. 못 찾으면 조용히 넘어가지 않고 실패한다(누락은 소리 없이 일어난다). */
function replaceOnce(html, re, to, what) {
  let n = 0;
  const out = html.replace(re, (...m) => { n += 1; return typeof to === 'function' ? to(...m) : to; });
  if (n !== 1) throw new Error(`${what}: 1곳이어야 하는데 ${n}곳`);
  return out;
}
const fillSlot = (html, name, body) => replaceOnce(
  html,
  new RegExp(`(<!--ssr:${name}-->)[\\s\\S]*?(<!--/ssr:${name}-->)`, 'g'),
  (_, a, b) => a + body + b,
  `ssr 자리 '${name}'`,
);
const setMeta = (html, attr, name, content) => replaceOnce(
  html,
  new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(">)`, 'g'),
  (_, a, b) => a + escAttr(content) + b,
  `<meta ${attr}="${name}">`,
);

/* ---------- JSON-LD: 조직 + 지점 3곳(주소·좌표·전화·운영시간) + FAQ ---------- */
const DAY_NAME = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
function openingHours(R, b) {
  // 여는·닫는 시각이 같은 요일끼리 묶는다
  const groups = new Map();
  for (const d of R.DAYS) {
    const h = R.hoursFor(b, d);
    if (!h) continue;
    const key = `${h.open}|${h.close}`;
    if (!groups.has(key)) groups.set(key, { opens: h.open, closes: h.close, days: [] });
    groups.get(key).days.push(DAY_NAME[d]);
  }
  return [...groups.values()].map((g) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: g.days.length === 1 ? g.days[0] : g.days,
    opens: g.opens,
    closes: g.closes,
  }));
}
/* 주소는 content/branches.json 에 한 줄로 있다(영문: "…, …, Mueang Phuket 83000").
 * 마지막 쉼표 뒤를 시·군, 그 앞을 도로명 주소, 다섯 자리 숫자를 우편번호로 나눈다. */
function postalAddress(b) {
  const full = b.address.en;
  if (!full) throw new Error(`지점 '${b.id}' 의 영문 주소가 비어 있다`);
  const zip = (full.match(/\b\d{5}\b/) || [])[0];
  const parts = full.replace(/\s*\b\d{5}\b\s*/, ' ').split(',').map((s) => s.trim()).filter(Boolean);
  const locality = parts.length > 1 ? parts.pop() : undefined;
  return {
    '@type': 'PostalAddress',
    streetAddress: parts.join(', '),
    ...(locality ? { addressLocality: locality } : {}),
    addressRegion: 'Phuket',
    ...(zip ? { postalCode: zip } : {}),
    addressCountry: 'TH',
  };
}
function jsonLd(R, l) {
  const url = pageUrl(l);
  const faq = [];
  for (let i = 1; D.i18n.en[`faq.q${i}`]; i += 1) {
    faq.push({ '@type': 'Question', name: R.t(`faq.q${i}`), acceptedAnswer: { '@type': 'Answer', text: R.t(`faq.a${i}`) } });
  }
  if (!faq.length) throw new Error('data.js i18n.en 에 faq.q1 이 없다');
  const graph = [
    {
      '@type': 'SportsOrganization',
      '@id': `${siteUrl}#org`,
      name: 'Dragon Gym Taekwondo Phuket',
      alternateName: ['ดราก้อนยิม เทควันโด ภูเก็ต', '드래곤짐 태권도 푸켓', 'Dragon Taekwondo Phuket'],
      url: siteUrl,
      logo: `${siteUrl}assets/logo.png`,
      image: `${siteUrl}assets/og-cover.jpg`,
      sport: 'Taekwondo',
      telephone: intlTel(D.mainPhone),
      sameAs: [D.facebookUrl, D.instagramUrl],
      location: D.branches.map((b) => ({ '@id': `${siteUrl}#${b.id}` })),
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}#website`,
      url: siteUrl,
      name: 'Dragon Gym Taekwondo Phuket',
      inLanguage: LANGS.map((x) => x.code),
      publisher: { '@id': `${siteUrl}#org` },
    },
    ...D.branches.map((b) => {
      const hours = openingHours(R, b);
      return {
        '@type': 'SportsActivityLocation',
        '@id': `${siteUrl}#${b.id}`,
        name: `Dragon Gym Taekwondo — ${R.L(b.name)}`,
        url: `${url}#branches`,
        image: `${siteUrl}${b.poster}`,
        parentOrganization: { '@id': `${siteUrl}#org` },
        telephone: intlTel(b.phones[0].number),
        address: postalAddress(b),
        geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lng },
        hasMap: R.mapsOpenUrl(b),
        ...(hours.length ? { openingHoursSpecification: hours } : {}),
      };
    }),
    { '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: l.code, mainEntity: faq },
  ];
  // </script> 로 끊기지 않게 < 를 이스케이프한다
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
  return `\n  <script type="application/ld+json">\n${json}\n  </script>\n  `;
}

/* ---------- <head>: 언어별 주소(hreflang) + og:locale ---------- */
function alternates(l) {
  const lines = [
    ...LANGS.map((x) => `<link rel="alternate" hreflang="${x.code}" href="${pageUrl(x)}">`),
    `<link rel="alternate" hreflang="x-default" href="${siteUrl}">`,
    `<meta property="og:locale" content="${l.ogLocale}">`,
    ...LANGS.filter((x) => x !== l).map((x) => `<meta property="og:locale:alternate" content="${x.ogLocale}">`),
  ];
  return `\n  ${lines.join('\n  ')}\n  `;
}

/* ---------- 한 언어의 페이지 ---------- */
function buildPage(template, l) {
  const root = l.code === BASE ? '' : '../';
  const R = win.DGT_RENDER(D, l.code, root);
  let html = template;

  if (l.code !== BASE) {
    const dict = D.i18n[l.code];
    const need = (key) => { if (typeof dict[key] !== 'string' || !dict[key]) throw new Error(`data.js i18n.${l.code} 에 '${key}' 가 없다`); return dict[key]; };

    // 1) data-i18n 글자 (사전에 없는 키는 화면과 같이 태국어 원문을 둔다)
    html = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g,
      (m, open, _tag, key, _inner, close) => (dict[key] === undefined ? m : open + escText(dict[key]) + close));

    // 2) 상대경로 → ../ (페이지 안 #앵커·절대 URL·tel: 등은 그대로)
    html = html.replace(/\b(src|href|srcset)="(?!#|\/|[a-z][a-z0-9+.-]*:)([^"]+)"/gi, (_, attr, v) => `${attr}="${root}${v}"`);
    html = html.replace(/href="\.\.\/\.\/"/g, 'href="../"');

    // 3) <html>, 언어 링크의 현재 표시
    html = replaceOnce(html, /<html lang="th">/g, `<html lang="${l.code}" data-root="${root}">`, '<html lang>');
    html = replaceOnce(html, / aria-current="true"/g, '', '언어 링크 aria-current');
    html = replaceOnce(html, new RegExp(`data-set-lang="${l.code}"`, 'g'), (m) => `${m} aria-current="true"`, `언어 링크 ${l.code}`);

    // 4) <head>
    html = replaceOnce(html, /<title>[\s\S]*?<\/title>/g, `<title>${escText(need('meta.title'))}</title>`, '<title>');
    html = setMeta(html, 'name', 'description', need('meta.desc'));
    html = setMeta(html, 'property', 'og:title', need('meta.ogTitle'));
    html = setMeta(html, 'property', 'og:description', need('meta.ogDesc'));
    html = setMeta(html, 'name', 'twitter:title', need('meta.ogTitle'));
    html = setMeta(html, 'name', 'twitter:description', need('meta.ogDesc'));
    html = setMeta(html, 'property', 'og:url', pageUrl(l));
    html = replaceOnce(html, /(<link rel="canonical" href=")[^"]*(">)/g, (_, a, b) => a + pageUrl(l) + b, 'canonical');
    html = replaceOnce(html, /<!doctype html>\n/g,
      `<!doctype html>\n<!-- 생성 파일 — 직접 고치지 않는다. 원본: site/index.html · site/data.js · site/content/*.json → node scripts/build-pages.mjs -->\n`, 'doctype');
  }

  // 5) 스크립트가 그리는 자리에 실제 내용
  const first = D.branches[0].id;
  html = fillSlot(html, 'alternates', alternates(l));
  html = fillSlot(html, 'jsonld', jsonLd(R, l));
  html = fillSlot(html, 'timeline', R.timeline());
  html = fillSlot(html, 'staff', R.staff());
  html = fillSlot(html, 'athletes', R.athletes());
  html = fillSlot(html, 'judges', R.judges());
  html = fillSlot(html, 'branches', R.branchCards(first, null));
  html = fillSlot(html, 'timetable', R.timetableAll());
  html = fillSlot(html, 'phones', R.trialPhones());
  html = fillSlot(html, 'footerBranches', R.footerBranches());
  return html;
}

/* ---------- 사이트맵: 언어별 주소 3개 + 서로를 가리키는 hreflang ---------- */
function sitemap(lastmod) {
  const alt = [
    ...LANGS.map((x) => `    <xhtml:link rel="alternate" hreflang="${x.code}" href="${pageUrl(x)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}"/>`,
  ].join('\n');
  const images = [
    { loc: `${siteUrl}assets/og-image.jpg`, title: 'Dragon Gym Taekwondo Phuket' },
    ...D.branches.map((b) => ({ loc: `${siteUrl}${b.poster}`, title: `Class schedule — ${b.name.en} branch` })),
  ].map((im) => `    <image:image>\n      <image:loc>${escText(im.loc)}</image:loc>\n      <image:title>${escText(im.title)}</image:title>\n    </image:image>`).join('\n');
  const urls = LANGS.map((l) => `  <url>
    <loc>${pageUrl(l)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${l.code === BASE ? '1.0' : '0.9'}</priority>
${alt}
${images}
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

const template = read('index.html');
let pagesChanged = process.argv.includes('--touch');
for (const l of LANGS) {
  const html = buildPage(template, l);
  const rel = `${l.dir}index.html`;
  const file = path.join(site, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  const before = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (before !== html) { writeFileSync(file, html, 'utf8'); pagesChanged = true; }
  console.log(`${rel} (${l.code}) ${html.length}자${before === html ? ' — 변경 없음' : ''}`);
}
/* lastmod 는 내용이 바뀐 날에만 바뀌어야 한다 — 페이지가 그대로면 기존 날짜를 유지한다. */
const smFile = path.join(site, 'sitemap.xml');
const prev = readFileSync(smFile, 'utf8');
const prevDate = (prev.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1];
const today = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const next = sitemap(pagesChanged || !prevDate ? today : prevDate);
writeFileSync(smFile, next, 'utf8');
console.log(`sitemap.xml lastmod ${(next.match(/<lastmod>([^<]+)/) || [])[1]}`);
