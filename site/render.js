/* Dragon Gym Taekwondo Phuket — 화면 조각 렌더러 (문자열만 만든다, DOM 을 건드리지 않는다)
 *
 * 브라우저(main.js)와 사전 렌더링(scripts/build-pages.mjs)이 이 파일 하나를 같이 쓴다.
 * 지점·시간표·코치진 HTML 을 두 곳에서 따로 만들면 검색엔진·AI 크롤러가 읽는 HTML 과 화면이 어긋나므로
 * 조각을 만드는 코드는 여기에만 둔다. 시각(지금 수업 중인지)처럼 실행 시점에만 아는 값은 인자로 받는다.
 *
 * 사용: const R = DGT_RENDER(D, lang, root)
 *   D    = window.DGT (data.js + content/*.json 병합 결과)
 *   lang = 'th' | 'en' | 'ko'
 *   root = 자원 경로 접두어. 태국어 페이지(/)는 '', 언어별 페이지(/en/, /ko/)는 '../'
 */
(function (global) {
  'use strict';
  const BASE = 'th'; // HTML 원문 언어
  const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  global.DGT_RENDER = function (D, lang, root) {
    const t = (key) => (D.i18n[lang] && D.i18n[lang][key]) ?? D.i18n[BASE][key] ?? key;
    // 관리자 페이지에서 비워 둔 언어는 빈 문자열로 저장되므로 빈 값도 다른 언어로 대체한다
    const L = (obj) => (obj && typeof obj === 'object' ? [lang, BASE, 'en', 'ko'].map((k) => obj[k]).find((v) => v != null && v !== '') ?? '' : obj);
    const LL = (obj) => [lang, BASE, 'en', 'ko'].map((k) => obj[k]).find((v) => Array.isArray(v) && v.length) || [];
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    // content/*.json 의 이미지 경로는 사이트 루트 기준 상대경로라 언어별 페이지에서는 접두어가 필요하다
    const asset = (p) => (/^([a-z][a-z0-9+.-]*:|\/)/i.test(p) ? p : root + p);
    const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
    const fmtPhone = (n) => n.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
    const telHref = (n) => 'tel:+66' + n.replace(/^0/, '');
    const progName = (key) => { const p = D.programs[key]; return p[lang] ?? p.en; };
    const bySlotTime = (a, c) => toMin(a.s) - toMin(c.s) || toMin(a.e) - toMin(c.e);

    /* 지점별 요일 영업시간 (시간표에서 유도) */
    function hoursFor(branch, day) {
      const slots = branch.schedule.filter((s) => s.d === day);
      if (!slots.length) return null;
      const open = slots.reduce((a, s) => (toMin(s.s) < toMin(a) ? s.s : a), slots[0].s);
      const close = slots.reduce((a, s) => (toMin(s.e) > toMin(a) ? s.e : a), slots[0].e);
      return { open, close };
    }
    // placeId 가 없는 지점(몰 안 도장 등)은 장소 검색어로 연다
    const mapsOpenUrl = (b) => b.mapsUrl || (b.placeId
      ? `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}&query_place_id=${b.placeId}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.mapsQuery || `${b.lat},${b.lng}`)}`);
    const mapsDirUrl = (b) => `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}${b.placeId ? `&destination_place_id=${b.placeId}` : ''}`;

    /* 지점 카드. now = { day, minutes } (태국 시간). 사전 렌더링에서는 null — "오늘 영업" 줄을 뺀다 */
    function branchCards(active, now) {
      return D.branches.map((b) => {
        let today = '';
        if (now) {
          const hrs = hoursFor(b, now.day);
          const isOpen = hrs && now.minutes >= toMin(hrs.open) && now.minutes < toMin(hrs.close);
          const hoursTxt = hrs ? `${t('openHours')} ${hrs.open}–${hrs.close}` : t('closedDay');
          today = `<span class="${isOpen ? 'open' : 'closed'}">${esc(t('today'))}: ${esc(hoursTxt)}</span>`;
        }
        // 카드 안에 링크(전화·길찾기)가 있어 button 대신 div[role=tab] + 키보드 처리
        return `<div class="branch${b.id === active ? ' is-active' : ''}" role="tab" tabindex="0" aria-selected="${b.id === active}" data-branch="${esc(b.id)}" id="branch-${esc(b.id)}">
        <div class="branch__head"><span class="branch__name">${esc(L(b.name))}</span>${b.main ? `<span class="branch__badge">${esc(t('mainBadge'))}</span>` : ''}</div>
        <p class="branch__addr">${esc(L(b.address))}</p>
        <div class="branch__meta">
          ${today}
          ${b.rating && b.rating.score ? `<span class="branch__rating">★ ${b.rating.score.toFixed(1)} <small>(${b.rating.count} ${esc(t('reviews'))})</small></span>` : ''}
        </div>
        <div class="branch__actions">
          <a href="${telHref(b.phones[0].number)}">${esc(t('call'))} ${fmtPhone(b.phones[0].number)}</a>
          <a href="${esc(mapsDirUrl(b))}" target="_blank" rel="noopener">${esc(t('directions'))}</a>
          <a href="${esc(mapsOpenUrl(b))}" target="_blank" rel="noopener">${esc(t('openMaps'))}</a>
        </div>
      </div>`;
      }).join('');
    }

    /* 전 지점 주간 시간표(글자). 화면의 탭 시간표는 한 번에 한 지점·하루만 보여 주므로,
     * 스크립트를 돌리지 않는 크롤러와 한눈에 보고 싶은 사람을 위해 전체를 표로 둔다. */
    function timetableAll() {
      return D.branches.map((b) => `<section class="sched-all__branch">
        <h4>${esc(L(b.name))} <small>${esc(L(b.area))}</small></h4>
        <p class="sched-all__addr">${esc(L(b.address))} · ${b.phones.map((p) => `<a href="${telHref(p.number)}">${fmtPhone(p.number)}</a>`).join(' · ')}</p>
        <table>
          <tbody>${DAYS.map((d) => {
    const slots = b.schedule.filter((s) => s.d === d).sort(bySlotTime);
    const cell = slots.length
      ? slots.map((s) => `${s.s}–${s.e} ${esc(progName(s.p))}${s.note ? ` (${esc(s.note)})` : ''}`).join('<br>')
      : esc(t('closed'));
    return `<tr><th scope="row">${esc(t('daysLong')[d])}</th><td>${cell}</td></tr>`;
  }).join('')}</tbody>
        </table>
      </section>`).join('');
    }

    /* 코치진·대표선수 (content/team.json) */
    const judges = () => D.team.judges.map((j) => `<li class="judge">
      <picture class="judge__photo"><img src="${esc(asset(j.img))}" alt="${esc(j.name.en)}" width="300" height="300" loading="lazy" decoding="async"></picture>
      <h4 class="judge__name">${esc(L(j.name))}</h4><p class="judge__role">${esc(L(j.role))}</p><p class="judge__note">${esc(L(j.note))}</p></li>`).join('');
    const staff = () => D.team.staff.map((s) => `<article class="mentor" data-tag="${esc(s.tag || '')}">
      <picture class="mentor__photo"><img src="${esc(asset(s.img))}" alt="${esc(s.name.en)}" width="300" height="300" loading="lazy" decoding="async"></picture>
      <div class="mentor__body"><p class="mentor__role">${esc(L(s.role))}</p><h4 class="mentor__name">${esc(L(s.name))}</h4>
        <ul class="mentor__items">${s.items.map((r) => `<li>${esc(L(r))}</li>`).join('')}</ul></div></article>`).join('');
    const timeline = () => D.team.coach.timeline.map((r) => `<li class="timeline__item${r.now ? ' is-now' : ''}">
      <span class="timeline__year">${esc(r.y)}${r.now ? `<small>${esc(t('team.now'))}</small>` : ''}</span>
      <span class="timeline__text">${esc(L(r))}</span></li>`).join('');
    const athletes = () => D.team.athletes.map((a) => `<li class="athlete${a.gold ? ' athlete--gold' : ''}">
      <picture class="athlete__photo"><img src="${esc(asset(a.img))}" alt="${esc(a.name.en)}" width="300" height="300" loading="lazy" decoding="async"></picture>
      <div class="athlete__body"><h4 class="athlete__name">${esc(L(a.name))}</h4>
        <ul class="athlete__items">${LL(a.items).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></li>`).join('');

    /* 체험 문의: 전화번호 목록 (대표번호 + 지점별 번호, 중복 제거) */
    const trialPhones = () => D.branches.flatMap((b) => b.phones.filter((p, i) => i > 0 || b.main)).filter((p, i, a) => a.findIndex((x) => x.number === p.number) === i)
      .map((p) => `<a href="${telHref(p.number)}"><svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1l-2.25 2.2z"/></svg>${fmtPhone(p.number)} <small>${esc(L(p.label))}</small></a>`).join('');

    const footerBranches = () => D.branches.map((b) => `<li><a href="${esc(mapsOpenUrl(b))}" target="_blank" rel="noopener">${esc(L(b.name))}</a></li>`).join('');

    return { DAYS, t, L, LL, esc, asset, toMin, fmtPhone, telHref, progName, bySlotTime, hoursFor, mapsOpenUrl, mapsDirUrl,
      branchCards, timetableAll, judges, staff, timeline, athletes, trialPhones, footerBranches };
  };
})(typeof window !== 'undefined' ? window : globalThis);
