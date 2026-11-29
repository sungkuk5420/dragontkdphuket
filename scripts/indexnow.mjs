/* IndexNow 로 사이트 주소를 Bing 에 바로 알린다 (ChatGPT 검색·Copilot 은 Bing 색인을 쓴다).
 *
 * Bing 웹마스터 도구 계정이 없어도 된다. 사이트 루트의 키 파일(site/<키>.txt, 내용 = 키)이 소유 증명이다.
 * 키 파일이 운영 사이트에 배포된 뒤에만 통한다 — 배포 전에 돌리면 403 이 난다.
 * 내용이 바뀐 배포 뒤에만 돌린다(같은 주소를 자꾸 보내면 무시된다).
 *
 * 실행: node scripts/indexnow.mjs          사이트맵의 모든 주소를 보낸다
 *       node scripts/indexnow.mjs --dry    보낼 내용만 출력
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const urlList = [...readFileSync(path.join(site, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('sitemap.xml 에 <loc> 가 없다');
const host = new URL(urlList[0]).host;

// 키 파일: 32자리 16진수 이름의 .txt, 내용이 이름과 같아야 한다
const keyFiles = readdirSync(site).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) throw new Error(`site/ 에 IndexNow 키 파일이 1개여야 하는데 ${keyFiles.length}개`);
const key = keyFiles[0].replace(/\.txt$/, '');
if (readFileSync(path.join(site, keyFiles[0]), 'utf8').trim() !== key) throw new Error('키 파일 내용이 파일 이름과 다르다');

const body = { host, key, keyLocation: `https://${host}/${key}.txt`, urlList };
console.log(JSON.stringify(body, null, 2));
if (process.argv.includes('--dry')) process.exit(0);

const live = await fetch(body.keyLocation);
if (!live.ok || (await live.text()).trim() !== key) throw new Error(`키 파일이 아직 배포되지 않았다: ${body.keyLocation} (${live.status})`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
// 200 = 접수, 202 = 접수(키 확인 대기)
if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow 실패 ${res.status}: ${await res.text()}`);
console.log(`IndexNow 접수 ${res.status} — ${urlList.length}개 주소`);
