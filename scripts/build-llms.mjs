/* site/llms.txt 생성 — AI 검색·답변 엔진(ChatGPT·Claude·Perplexity·Gemini 등)이 읽는 사이트 요약.
 *
 * 왜 스크립트인가: 화면은 태국어 HTML + JS 로 그려지는데, AI 크롤러 대부분은 JS 를 실행하지 않아
 * 지점·시간표·영문 문구를 보지 못한다. 같은 내용을 손으로 한 번 더 적으면 관리자 페이지에서 고친 값과
 * 어긋나므로, 화면과 같은 원본(site/data.js 사전 + site/content/*.json)에서 매 배포마다 다시 만든다.
 * 결과물(site/llms.txt)은 커밋한다(배포는 site/ 를 그대로 올린다). 문구·지점·시간표·코치진을 고친 뒤에는
 * 이 스크립트를 다시 돌려 함께 커밋한다.
 *
 * 실행: node scripts/build-llms.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const readJson = (rel) => JSON.parse(readFileSync(path.join(site, rel), 'utf8'));

/* data.js 는 브라우저용(window.DGT)이라 가짜 window 로 읽는다. 끝의 fetch 로더는 쓰지 않는다. */
const win = {};
vm.runInNewContext(readFileSync(path.join(site, 'data.js'), 'utf8'), {
  window: win,
  fetch: () => new Promise(() => {}),
});
const D = win.DGT;
const en = D.i18n.en;
const { branches } = readJson('content/branches.json');
const team = readJson('content/team.json');
const contact = readJson('content/contact.json');

/* 사전 키가 빠졌으면 빈 줄을 내보내지 말고 바로 실패한다. */
const t = (key) => {
  const v = en[key];
  if (typeof v !== 'string' || !v) throw new Error(`data.js i18n.en 에 '${key}' 가 없다`);
  return v;
};
const intl = (n) => `+66 ${n.slice(1, 3)} ${n.slice(3, 6)} ${n.slice(6)}`; // 0869515115 → +66 86 951 5115
const mapsUrl = (b) => b.mapsUrl
  || `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}${b.placeId ? `&query_place_id=${b.placeId}` : ''}`;

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
function scheduleLines(schedule) {
  return DAYS.map((d) => {
    const slots = schedule.filter((s) => s.d === d).sort((a, b) => a.s.localeCompare(b.s));
    if (!slots.length) return `  - ${en.daysLong[d]}: no classes`;
    const text = slots.map((s) => {
      const p = D.programs[s.p];
      if (!p) throw new Error(`시간표의 프로그램 '${s.p}' 가 data.js programs 에 없다`);
      return `${s.s}–${s.e} ${p.en}${s.note ? ` (${s.note})` : ''}`;
    }).join('; ');
    return `  - ${en.daysLong[d]}: ${text}`;
  });
}

const url = D.siteUrl;
const out = [];
const add = (...lines) => out.push(...lines);

add(
  '# Dragon Gym Taekwondo Phuket',
  '',
  `> ${t('hero.lead')} Thai name: ดราก้อนยิม เทควันโด ภูเก็ต. Korean name: 드래곤짐 태권도 푸켓.`,
  '',
  `This file is a plain-text summary of ${url} for AI assistants and search engines. It is generated from the same data the website displays. The website is in Thai by default; English: ${url}?lang=en, Korean: ${url}?lang=ko.`,
  '',
  '## About',
  '',
  t('about.p1'), '', t('about.p2'), '', t('about.p3'),
  '',
  '## Programs',
  '',
  t('programs.lead'),
  '',
);
for (const key of Object.keys(D.programs)) add(`- **${t(`prog.${key}.t`)}** — ${t(`prog.${key}.d`)}`);

add('', '## Branches and weekly timetable', '', `Time zone: ${D.timeZone}. ${t('schedule.note')}`, '');
for (const b of branches) {
  add(
    `### ${b.name.en} — ${b.area.en}${b.main ? ' (main gym)' : ''}`,
    '',
    `- Thai name: ${b.name.th}`,
    `- Address: ${b.address.en}`,
    `- Address (Thai): ${b.address.th}`,
    `- Phone: ${b.phones.map((p) => `${intl(p.number)} (${p.label.en})`).join(', ')}`,
    `- Google Maps: ${mapsUrl(b)}`,
    `- Coordinates: ${b.lat}, ${b.lng}`,
  );
  if (b.rating) add(`- Google rating: ${b.rating.score} (${b.rating.count} reviews)`);
  add('- Classes:', ...scheduleLines(b.schedule), '');
}

add('## Coaches', '');
for (const s of team.staff) add(`- **${s.name.en}** — ${s.role.en}. ${s.items.map((i) => i.en).join('; ')}.`);
add('', `### ${t('team.judgesTitle')}`, '', t('team.judgesLead'), '');
for (const j of team.judges) add(`- **${j.name.en}** — ${j.role.en}. ${j.note.en}.`);
add('', `## ${t('team.athletesTitle')}`, '');
for (const a of team.athletes) add(`- **${a.name.en}** — ${a.items.en.join('; ')}`);

add(
  '',
  '## Free trial class',
  '',
  `The first trial class is free. ${t('trial.lead')}`,
  '',
  `What to bring: ${t('trial.bring1')}. ${t('trial.bring2')}. ${t('trial.bring3')}.`,
  '',
  '## FAQ',
  '',
);
for (let i = 1; en[`faq.q${i}`]; i += 1) add(`**${t(`faq.q${i}`)}** ${t(`faq.a${i}`)}`, '');

add(
  '## Contact',
  '',
  `- Main phone: ${intl(D.mainPhone)}`,
  `- LINE: ${contact.line.url}`,
  `- WhatsApp: ${contact.whatsapp.url}`,
  `- Facebook Messenger: ${contact.messenger.url}`,
  `- Facebook: ${D.facebookUrl}`,
  `- Instagram: ${D.instagramUrl}`,
  `- Website: ${url}`,
  '',
);

const file = path.join(site, 'llms.txt');
writeFileSync(file, out.join('\n'), 'utf8');
console.log(`llms.txt ${out.length}줄 → ${file}`);
