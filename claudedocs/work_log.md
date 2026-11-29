# 작업 로그

## 2026-10-28 (수)

1. docs(estimate): Dragon Gym Taekwondo 공식 사이트 제작 일본어 見積書 작성 (`docs/estimate_ja.html`, 합계 ¥100,000)
   - 12개 항목(기획·디자인/페이지 6+1/타이어 다국어/CMS/SEO/도메인·호스팅 1년/공개·1개월 서포트)으로 정확히 10만엔 배분.
   - 소비세는 국외 역무제공 불과세로 0 처리. 일본 사업자 명의로 발행 시 세별 ¥100,000 + 10% 로 바꿔야 함(보류).
   - 발행자 정보는 공란. main 브랜치라 커밋 미실행(untracked 유지). 아티팩트: https://claude.ai/artifact/GrVCL97mMCQ6bArZ8rtAXx
   - 사용자 지시로 한국어로 전환, 도메인·서버 비용은 별도(고객 카드 직접 청구). 이후 항목별 금액을 없애고 작업 목록 + 일괄 ¥100,000 형식으로 변경, 납기 1주일·납품 후 지불로 수정.

2. feat(site): Dragon Gym Taekwondo Phuket 원페이지 사이트 신규 제작 (`site/`, GitHub Pages 워크플로, 브랜치 `feat/site`, 커밋 257f181)
   - ReizTaekwondo 와 같은 무빌드 정적 구성(GSAP+Lenis, 구글맵 output=embed 키 없음)에 Leaflet+OSM 개요지도·EN/TH 토글·실시간 시간표 하이라이트를 추가. DB 불필요라 Supabase 미도입(문의는 LINE QR·Messenger·전화 링크).
   - 지점 3곳은 구글맵 등록 확인(Suan Luang=Dragon Taekwondo @ Phuket Town 4.8★16, Boat Lagoon 5.0★2, Srisoonthorn 5.0★5). 2022 기사의 Limelight Avenue 지점은 구글맵에 없어 제외. 지점명 없는 포스터 2장은 Boat Lagoon(빨강)/Srisoonthorn(노랑)으로 추정 배정 — 도장 확인 필요. 태국어 문구는 초안(원어민 검수 필요).
   - 레포가 private 이라 무료 Pages 불가 → 사용자가 public 전환 + Pages Source=GitHub Actions 설정해야 배포됨. CARTO 타일은 키 요구로 OSM 표준 타일 사용. 헤드리스 Chrome 최소 폭 500px 라 모바일 캡처는 500px 기준.

3. feat(i18n): 기본 언어 태국어 + ไทย/EN/한국어 전환 버튼(`?lang=ko` 도 지원)
   - HTML 원문을 태국어로 바꾸고(SEO·첫 화면 깜빡임 방지) 영어·한국어는 `data.js` 사전으로 치환. 영어 사전은 기존 HTML 영문에서 스크립트로 추출.
   - 한국어 표시 서체는 Black Han Sans 를 큰 제목에만, 숫자(시간·통계)는 언어 무관 Bebas Neue 로 고정 — 전체 적용 시 탭·시간이 거칠고 줄바꿈됐음.
   - 한국어·태국어 문구 모두 초안. 커밋 미실행 시점에 기록, 아래 커밋 해시 참조.

4. chore(deploy): feat/site 푸시 → 원격 main 생성(API, 5d6bdca) → 사용자가 레포 public 전환 → Pages(Actions) 활성화·첫 배포 성공 (run 40712525136)
   - 운영 URL https://sungkuk5420.github.io/dragontkdphuket/ 응답 확인. 레포 공개 전환 명령은 자동 모드가 막아 사용자가 직접 실행.

## 2026-10-29 (목)

1. feat(site): 페이스북 최신 게시물 피드·인스타 임베드·포스터 상시 노출·LINE/WhatsApp 직접 연결, 이메일 없는 문의폼 제거
   - 페이지 플러그인 타임라인은 비로그인에도 게시물을 안 그려서 버림. 대신 scripts/fetch-fb-feed.mjs(헤드리스 Chrome+CDP, 의존성 없음)가 공개 페이지를 읽어 site/feed.json+site/feed/img 저장, pages.yml 이 6시간마다 수집·커밋·배포. CI IP 가 로그인 장벽에 막히면 마지막 커밋 피드로 배포(실패 허용).
   - LINE(line.me/ti/p/K2-bgRDOkr)·WhatsApp(wa.me/qr/YKCJST5QMUUOA1) 링크는 사용자가 준 QR 을 OpenCV 로 디코드. 인스타 dragon_tkd_poomsae 게시물은 2020년 것 4개뿐(프로필 최신분). String.replace 치환문자열의 $$→$ 변환으로 main.js 가 깨졌던 사고 있음 — 치환은 함수로 넘길 것.
   - CI 첫 수집은 로그인 장벽으로 1건만 읽혀 12건 피드를 덮어씀 → 교체 대신 병합(새 글 앞, 기존 글 유지, 최대 12건)으로 수정하고 로컬 수집으로 12건 복구.

2. feat(about): 소개 섹션 오른쪽에 SEA Games 2022 금메달리스트 타나끄릿 욧락 하이라이트 카드(경기 사진+GOLD 배지) 추가
   - 사진: Bangkok Post 2022-05-18 기사 이미지 4309642(Reuters, 캡션 "Thanakrit Yodrak celebrates winning the men's 58kg title"), OCA 프로필(소속 Dragon Gym 명시) 증명사진과 얼굴 대조. 처음 넣은 Bangkok Insight 경기 사진은 사용자 확인 결과 다른 선수였음 — 기사 본문 서술만 믿고 사진 캡션 없이 고른 게 원인. 보도사진 저작권 미확인.
   - 태국어 닉네임 표기("함만")는 확인 불가라 태국어 카드에선 이름만 표기.

2. fix(branches): 보트라군 지점 제거(도장 확인: 탈랑으로 이전), Srisoonthorn→탈랑 이름 변경, 본관 주소 4/1 ถ.วิรัชหงษ์หยก 로 갱신
   - 사용자가 준 구글맵 링크 ftid 가 기존 등록(본관 0x305031e7501a1d45, 탈랑 0x30503700427ab0bf)과 일치. 구글맵의 보트라군 등록은 아직 영업 중 표시라 도장 측 정보를 우선. 이어서 라임라이트 지점(Limelight Phuket 몰 2/23 Dibuk Rd, 단독 구글 등록 없어 몰 좌표) 추가 → 3개 지점. 포스터 배정은 추정: 라임라이트=빨강, 탈랑=노랑(도장 확인 필요).

3. chore(domain): GitHub Pages 커스텀 도메인 dragongymphuket.com 연결 (고대디 DNS, 사용자 설정)
   - 고대디 기본 `A @ Parked` 레코드가 남아 주차 페이지가 떴음 → 삭제 후 즉시 반영, http→https 301·https 200 확인.
   - site/ 의 canonical·OG·구조화데이터·sitemap·robots·data.js 주소를 새 도메인으로 치환. 다른 작업의 미커밋 변경과 섞여 있어 커밋 미실행.

3. feat(i18n): 언어 버튼 클릭 시 주소창에 ?lang= 동기화 (태국어는 파라미터 제거, history.replaceState)
   - ?lang= 로 열기는 원래 운영에서 동작했음(재현 확인). 빠진 건 버튼→URL 방향이라 보이는 언어 그대로 링크 공유가 안 됐던 것. 저장된 언어로 열릴 때도 주소에 반영.
   - 다른 세션이 나머지 변경을 먼저 커밋해 이 변경만 분리 커밋. 푸시 미실행.

4. fix(instagram): 인스타 연동 계정을 dragon_tkd_poomsae → dragon_gym_taekwondo 로 교체(사용자 지시), 비로그인 노출 최신 릴 3개 임베드. 커밋 이 항목 아래 해시 참조.
   - 이후 사용자가 직접 준 금메달 세리머니 사진(1020²)으로 다시 교체, 카드 비율 3:2→4:3 (얼굴·메달이 잘리지 않게).

3. feat(seo): 링크 미리보기 이미지를 시안 #1(실제 대회 점프킥 사진+타이포)로 교체, 하위 경로용 404.html 추가
   - 기존 og-image.jpg 는 AI 가공 느낌이라 교체. 페북·LINE 캐시를 피하려고 파일명을 og-cover.jpg 로 새로 둠(기존 파일은 삭제 확인 전이라 남겨둠). 높이 629→630.
   - 단일 페이지라 하위 라우트는 GitHub Pages 의 404.html 로 처리: 같은 OG 태그 + 홈으로 이동(쿼리·해시 유지). 404 상태라 일부 크롤러는 미리보기를 안 쓸 수 있음.

5. feat(team): 코치진(유영택 코치 경력 타임라인)·드래곤짐 출신 국가대표 5명 섹션 추가, 챔피언 카드를 SEA Games 2021·2023 금메달 2회로 수정
   - 도장 제공 이미지에서 사진 크롭(assets/team). 누칫 락 선수는 사용자 지시로 제외. 선수 영문·태국어 이름은 한국어 표기에서 옮긴 추정 표기라 도장 검수 필요.

6. feat(team): 코치 사진 인물 표시(왼쪽 최영석 감독·오른쪽 유영택 코치), 최영석(찻차이 최) 태국 국가대표팀 총감독 카드 추가
   - 이력은 사용자 제공 요약(위키백과·조선일보·YTN) 기준. 사용자가 오른쪽 인물을 "유영석"이라 적었으나 도장 이미지·기사 모두 유영택이라 유지(확인 요청).

7. feat(team): 감독·코치진 3명(최영석·유영택·타나크릿 코치) 구성, 승단 심사위원진 3명(박희강·최영석·유영택) 패널 추가
   - 타나크릿은 코치진과 국가대표 선수 목록 양쪽에 노출(사용자 지시). 박희강 코치 소개는 사진의 2022 소피아 세계 카데트 선수권 정보까지만 기재.

8. fix(team): 유영택 코치 개인 사진(상반신)으로 교체, 사진 아래 좌우 이름표 제거, 오른쪽 블록을 코치진(유영택·타나크릿)만으로, 박희강 코치 아시안게임 금메달 추가
   - 사용자는 "1988년 방콕 아시안게임"이라 했으나 1988년엔 아시안게임이 없고 방콕 대회는 1998년 → 1998 로 표기(도장 확인 필요).

9. feat(admin): DB 없는 관리자 페이지(/admin, Sveltia CMS 0.238.1) — 지점·시간표·포스터, 코치진·선수 사진, 인스타·릴스를 site/content/*.json 으로 분리
   - Decap 대신 Sveltia: 토큰 로그인이 내장돼 OAuth 중계 서버 없이 동작하고 업로드 이미지를 webp 로 자동 변환. 이미지 저장소는 레포(site/assets/uploads).
   - 이미지 필드를 확장자 없는 키 → webp 전체 경로로 바꾸고 jpg 폴백 <source> 제거. 원본 data.js 와 병합 결과 deep-equal 확인. LINE/WhatsApp 링크는 main.js 미사용이라 CMS 제외.
   - 견적서(docs/견적서.html) 유지보수 월 요금 행 삭제(docs/ 는 미추적이라 커밋 제외). 미완: CMS 로그인·실제 저장은 main 머지 후 토큰으로 확인 필요.
   - PR #2 로 main 머지(0adf2e6), Pages 배포 성공. 운영 /admin/·content/*.json 200, 지점 3·심사위원 3·선수 5 렌더링 확인.

10. feat(admin): 관리자 비밀번호 잠금 — GitHub 토큰을 비밀번호로 암호화해 site/admin/auth.json 으로 레포에 저장, 첫 접속 시 초기 비밀번호 설정
   - 사용자는 토큰 평문 레포 저장을 원했으나 레포 공개라 거절, 암호화 저장으로 대체. 해제한 토큰은 localStorage 'sveltia-cms.user' 에 넣어 Sveltia 자동 로그인(번들 코드로 확인).
   - 채팅에 붙인 토큰은 쓰지 않음 — 초기 설정은 사용자가 화면에서 직접. 설정·잠금해제·로그인 유지는 가짜 토큰+API 스텁으로 검증, 실제 GitHub 저장은 미검증. 커밋 이 항목 아래 해시.

11. feat(admin): LINE·WhatsApp QR 이미지와 링크, Messenger 링크를 관리자 페이지에서 수정 (content/contact.json)
   - HTML 의 링크 9곳·QR 2곳에 data-contact 표시를 달고 main.js 가 로드 후 덮어씀. HTML 값은 로드 전 기본값으로 유지(첫 화면 깜빡임 방지).
   - data.js 의 미사용 messengerUrl/lineUrl/whatsappUrl 은 contact.json 과 이중 관리가 되어 제거. 임시 값으로 화면 반영 확인 후 원복.

12. fix(admin): 초기 설정 403 시 원인 안내 — 레포 API permissions 는 계정 권한이라 Read-only 토큰을 사전에 못 거름
   - 사용자 실제 설정에서 PUT 403 (main 보호·룰셋 없음 확인). 토큰 Contents 권한이 Read-only 인 것으로 판단, 안내 문구로 해결 경로 제시.

13. feat(admin): Sveltia 를 걷어내고 자체 관리자 화면으로 교체 (tkd.reizwings.jp 관리자와 같은 상단바+왼쪽 목록+카드 편집, 강조색만 금색)
   - 데이터는 그대로 site/content/*.json. 저장은 Git Data API 로 JSON·이미지를 커밋 하나로(중간 상태 배포 방지, main 이동 시 1회 재시도). 사용자 피드백: Sveltia 화면이 보기 어려움.
   - 주간 시간표 그리드·구글맵 링크→좌표 자동·인물 카드 다이얼로그·QR 미리보기. 사이트 L() 을 빈 문자열도 다른 언어로 대체하게 수정(관리자에서 태국어를 비우면 빈칸이 되던 문제).
   - GitHub API 스텁 테스트 페이지로 편집→저장 커밋 내용·이미지 크롭·모바일 확인. 실제 GitHub 저장은 토큰 권한 수정 후 사용자 확인 필요.

14. feat(admin): 관리자 화면 한국어·English·ไทย 전환, 기본 한국어 (d43f134)
   - 화면 문구만 번역. 커밋 메시지는 한국어 고정, 사이트 내용의 3개 국어 칸은 그대로. 인물·지점 이름 표시는 화면 언어 칸을 우선 사용.
   - 모바일 상단바가 태국어에서 넘쳐 언어는 KO/EN/TH, 사이트·로그아웃은 아이콘으로 바꿈. 스텁 서버로 3개 국어·다이얼로그·360/320px 화면 확인.
   - 다른 세션의 관원 장부 변경(auth.js·repo.js 미커밋)은 커밋에서 빼고 번역 부분만 스테이징. 장부 쪽 오류 문구 번역은 작업 트리에만 있음.

15. feat(admin): 관원·회비 장부 — 관원 명단과 월별 납부표(✓·미납·휴원), 달별 요약·미납자, 지점 필터·검색, CSV
   - 레포 공개라 이름·연락처는 암호문(admin-data/members.enc.json, site/ 밖)만. 키는 비밀번호·복구 코드로 이중 포장해 auth.json 에 — Supabase 등 별도 DB 는 검토 후 무료·무서버 유지 위해 버림.
   - 비밀번호 변경·재설정은 배포본이 아닌 레포 최신 auth.json 기준(갓 만든 장부 키를 덮어쓰지 않게). openDialog 버튼 변수 t 가 번역 함수를 가려 삭제가 죽던 버그도 수정.
   - 스텁 API 로 생성·잠금해제·저장(암호문만 커밋)·비밀번호 변경·복구 코드 재설정·360px 화면 확인. 실제 GitHub 저장은 사용자 확인 필요.

16. feat(admin): 관원 엑셀 양식 받기·업로드로 일괄 등록, 내려받기도 .xlsx 로
   - CSV 는 엑셀이 저장할 때 ANSI(cp949/cp874)로 바뀌어 한글·태국어가 깨질 수 있어 .xlsx 로. SheetJS mini 를 CDN 대신 vendor/ 에 사본으로(토큰 다루는 화면이라 외부 스크립트 배제), 쓸 때만 로드.
   - 엑셀이 바꿔 버리는 값 복원: 숫자가 된 전화번호 앞 0, 날짜가 된 등록월. 머리글은 3개 언어 어느 이름이든 인식, 같은 이름+지점은 건너뜀, 오류 줄은 사유 표시 후 제외.
   - 스텁 API 로 양식 내용·업로드 미리보기(추가4·중복1·오류3)·저장 암호문·내려받기→재업로드 전부 중복 확인. 커밋 이 항목 아래 해시.

## 2026-10-31 (토)

1. chore(seo): Google Search Console 에 dragongymphuket.com 도메인 속성 등록·사이트맵 제출·메인 색인 요청
   - GoDaddy Domain Connect 자동 인증은 구글 다중 로그인(u/2) 탓에 401 로 실패 → TXT(@, google-site-verification=Cakpxa3g_…) 를 사용자가 수동 추가해 인증. 값 앞에 공백이 들어갔지만 인증은 통과.
   - 이 TXT 를 지우면 소유권이 풀린다. 코드 변경 없음(커밋 미실행).

## 2026-11-29 (일)

1. feat(seo): AI 크롤러(GPTBot·ClaudeBot·PerplexityBot·Google-Extended 등) 명시 허용 + AI 용 요약 llms.txt 생성 스크립트
   - 화면이 태국어 HTML+JS 라 JS 를 안 돌리는 AI 크롤러는 지점·시간표·영문 문구를 못 본다 → data.js 사전과 content/*.json 에서 영문 llms.txt 를 생성(손으로 한 번 더 적으면 관리자 수정과 어긋남).
   - robots.txt 는 Disallow 를 Allow 앞에 둠: 첫 일치 방식 파서(파이썬 표준 등)에서는 기존 순서로 /admin/ 이 열려 있었다. 표준 파서로 16개 봇의 / 허용·/admin/ 차단 확인.
   - 보류: 배포 워크플로에 `node scripts/build-llms.mjs` 단계 추가는 CI 수정이라 미실행 — 그 전까지 관리자 페이지에서 내용이 바뀌면 llms.txt 는 손으로 재생성해야 한다. 커밋 이 항목 아래 해시.

2. feat(seo): 언어별 주소(/ · /en/ · /ko/) 사전 렌더링 — 문구·지점·전체 시간표·코치진·JSON-LD 를 HTML 글자로, 사이트맵 hreflang, IndexNow 키
   - 화면 조각을 render.js 로 빼 main.js 와 빌드(build-pages.mjs)가 같이 쓴다(두 번 적으면 크롤러용 HTML 과 화면이 어긋남). 언어 버튼은 치환 대신 링크, 옛 ?lang= 과 저장된 선택은 <head> 인라인 스크립트가 새 주소로 옮김.
   - JSON-LD 는 손으로 적던 것을 branches.json 에서 생성(라임라이트 운영시간이 빠져 있었다). 구조화 주소는 한 줄 영문 주소를 쉼표로 나눈 것이라 시·군 구분이 원래 손글씨와 조금 다르다.
   - 미완: 배포 워크플로에 빌드 단계 추가(CI 수정)는 사용자 확인 대기 — 그 전까지 관리자 저장 뒤 크롤러용 HTML 은 손으로 재빌드. IndexNow 전송(`node scripts/indexnow.mjs`)은 main 배포 뒤. 커밋 e231364.

3. chore(seo): Bing 웹마스터 도구에 dragongymphuket.com 등록(Search Console 에서 가져오기)·sitemap.xml 제출
   - Search Console 속성은 도장 구글 계정(u/2, Yongtaek Yoo)에만 있어 그 계정으로 bing.com 에 조회 전용 동의(사용자 승인). 메타 태그 인증은 푸시가 한 번 더 필요해 버림.
   - 제출 시점의 운영 사이트맵은 옛 것(주소 1개) — main 배포 뒤 Bing 이 다시 읽으면 /en/·/ko/ 가 잡힌다. 코드 변경 없음.

2. ci(pages): 액션을 Node 24 런타임 버전으로 올리고 배포 직전에 llms.txt 를 다시 생성
   - checkout v4→v7, setup-node v4→v7, configure-pages v5→v6, upload-pages-artifact v3→v5, deploy-pages v4→v5, setup-chrome v1→v2(각 action.yml 에서 node24 확인).
   - setup-chrome v2 는 기본이 stable 로 바뀌어 `chrome-version: latest` 로 v1 때 동작 유지(페이스북 수집기가 브라우저 차이에 민감). upload-pages-artifact v4+ 는 dotfile 을 빼지만 site/ 의 dotfile 은 .nojekyll 뿐이고 Actions 배포라 무관.
   - CI 에서 만든 llms.txt 는 레포에 되돌려 커밋하지 않음(배포본 기준). 미검증: 워크플로는 main 에서만 돌아 머지 후 첫 실행으로 확인해야 한다.
