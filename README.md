# enp travel — 여행 버킷리스트

enp님 전용 여행 버킷리스트 웹앱. 다녀온 곳과 가고 싶은 곳을 **실제 국기 이미지 · 나라 · 도시 · 연도**와 함께 모으고, 여행지 카드를 누르면 **여행 사진 갤러리**가 열린다.

라이브: https://e0ruv.github.io/enp-travel/ (GitHub Pages, `main` / root — 2026-12-16 활성화·HTTP 200 확인)

## 여행 감성 디자인 (Travel Editorial)

금융 대시보드가 아니라 **여권과 보딩패스**처럼 보이도록 잡았다.

- **색**: 다크 = 깊은 미드나잇 오션 네이비 + 선셋 앰버/골드 + 에메랄드 · 라이트(여권 종이) = 따뜻한 오프화이트 + 잉크 네이비 + 테라코타/스탬프 레드
- **배경**: Natural Earth 110m 육지 폴리곤을 2.6° 격자로 샘플링해 만든 **점선 세계지도**(`icons/world-dots.svg`, 2,290개 점 · 31KB)를 CSS 마스크로 깔고, 그 위에 은은한 **항로 곡선**(인라인 SVG 점선 3줄)과 대기광을 얹었다.
- **타이포**: 전부 애플 시스템 폰트 스택(`-apple-system, BlinkMacSystemFont, SF Pro Display/Text, Apple SD Gothic Neo, Pretendard, system-ui`). 웹폰트는 쓰지 않고, 숫자는 `tabular-nums`로 고정폭. 마이크로 라벨은 대문자 + 자간.
- **상단 = 여권 헤더 (숫자 없음)**: `ENP PASSPORT` + 오늘 날짜, 그 아래 항로 — 왼쪽 `SEOUL`(`ICN`), 점선 위를 **비행기 아이콘이 다녀온 비율 위치까지** 날아가는 트랙, 오른쪽 `?`(`TBD`, 도착지 미정). 맨 아래 `NEXT GATE` 줄에서 다음 목표 하나만 보여 준다. 방문 수·진행률·완주율 링·통계 칸은 두지 않는다.
- **목록 = 보딩패스 티켓 (레퍼런스 항공권 구조)**
  - 맨 위 **컬러 헤더 띠**가 메인과 스텁을 한 줄로 잇는다: `✈ ENP AIRLINES` · `BOARDING PASS` · (스텁 칸) `BOARDING PASS`. 다녀온 곳은 에메랄드→골드, 가고 싶은 곳은 앰버 톤.
  - **왼쪽 `FROM` / 큰 `ICN` / `SEOUL`**, 가운데 **점선 호 + 비행기 아이콘**, 오른쪽 **`TO` / 큰 공항 코드(`CTS`·`NRT`·`IST`…)** / **국기 + 영문 도시명**. 도시 코드는 도시 이름에서 자동으로 만든다.
  - 그 아래 정보 줄: `PASSENGER` **ENP** · `COUNTRY` · `YEAR`(`2016` / `2028 예정` / `미정`) · `REGION` · `MEDIA`(`📷 N`, `🎬 N`). 우선순위 ★4~5는 맨 오른쪽에 별로만 표시. 메모·목표 시기·예산은 한 줄 메타로.
  - 절취선 바로 왼쪽에 **세로 바코드**, 오른쪽 스텁에는 미니 `ICN ┄ 코드` · `BOARDED`/`WISHLIST` · 연도 또는 `TBD` · `PAX ENP` · **가로 바코드** · 원탭 체크/수정/삭제 버튼.
  - 카드 자체에 방문 수·남은 수 같은 카운트는 두지 않고, 필터 탭과 권역 칩도 숫자 없이 라벨만. Japan도 다른 아시아 국가와 같은 `아시아` 권역으로 묶는다.
- **상세 = 여권 페이지**: 국기·도시 타이포·배지, `PASSPORT STAMP · 2024.04` 점선 위에 크게 찍힌 원형 스탬프.
- 헤더는 로고 아이콘 없이 `enp travel` 타이포만 남겼다.

## 기능

- **상단 여권 헤더**: 여권 브랜드·오늘 날짜, 항로 진행 트랙(`SEOUL ICN ──→ ? TBD`), 다음 목표(`NEXT GATE`).
- **필터 & 검색**:
  - 상태 세그먼트: `전체` · `가고 싶은 곳` · `다녀온 곳`
  - 권역 칩: `국내` · `아시아` · `유럽` · `미주/기타` (숫자 없이 라벨만 · 일본은 아시아에 통합)
  - 검색: 나라(영문·한글 별칭)·도시·ISO 코드·메모·연도
  - 정렬: `추가순` · `우선순위순` · `다녀온 날짜순`
- **여행지 목록**: 실제 국기 사진(flagcdn, 실패 시 국기 이모지 폴백), `FROM ICN → TO 코드` + 국기·도시, `PASSENGER ENP · COUNTRY · YEAR · REGION · MEDIA`, 스텁의 `BOARDED` / `WISHLIST`와 연도(`2016` / `2027 예정` / `TBD`), 메모·목표 시기·예산 한 줄.
  - 원탭 상태 전환(가고 싶음 → 다녀옴: 오늘 날짜 자동), 수정, 삭제
  - 카드 클릭 → 상세 모달 + 사진 갤러리
- **추가/수정 시트**:
  - 도시·장소명(쉼표로 여러 도시: `Kyoto, Nara` → 목록에 `Kyoto / Nara`)
  - 국가 선택: 검색 가능한 80여 개국 목록(영문명 표시, 한글·ISO 검색), ISO-2 코드 자동 매칭 + 목록에 없는 나라 직접 입력
  - 권역 자동 선택(국가 기준) + 수동 변경
  - 상태: `가고 싶음` / `다녀옴 ✓`
  - 다녀옴: 다녀온 날짜(date) · 연도(4자리) — 날짜를 고르면 연도 자동
  - 가고 싶음: 목표 연도 빠른 선택(올해~+3년, 미정) · 목표 시기 · 예산
  - 우선순위 ★1~5, 한 줄 메모
- **여행지 상세 & 사진 갤러리**:
  - 카드를 누르면 상세 모달: 국기, 나라 · 도시, 배지, 우선순위, 다녀온 날짜/목표 연도·시기·예산, 메모, 상태 전환·수정·삭제
  - 사진·동영상 여러 개 업로드(`input[type=file] accept="image/*,video/*" multiple`)
  - 사진 → 브라우저 캔버스로 **최대 1600px · WebP(q .82)** + 썸네일(600px)로 줄여 **IndexedDB**에 영구 보관, 용량이 크면 JPEG로 자동 폴백
  - 동영상(`.mp4` `.mov` `.webm` 등) → **원본 Blob 그대로** IndexedDB에 저장(용량 안내 표시). `<video muted playsinline>`로 0.1초 부근 첫 프레임을 캔버스로 읽어 **WebP 포스터 썸네일**을 만들고, 뽑지 못하면 깔끔한 비디오 아이콘으로 폴백
  - 3열 그리드: 동영상 썸네일에는 `▶` 재생 배지와 재생시간, 사진 탭 → **전체화면 라이트박스**(이전/다음 버튼, ←/→ 키, 모바일 스와이프, 카운터, Esc/닫기). 동영상은 `<video controls playsinline>`로 바로 재생하고 다른 미디어로 넘기면 이전 영상은 `pause()`
  - 미디어별 삭제(×) · 여행지 삭제 시 그 여행지의 사진·동영상도 함께 삭제
  - 가고 싶은 곳에도 참고/캡처 사진·동영상 업로드 가능, 목록 카드에 `📷 N` / `🎬 N` 배지
- **저장 & 동기화**:
  - `localStorage` 즉시 저장 + `IndexedDB` 백업(`enp-travel` DB: `kv`, `photos`)
  - JSON 내보내기/불러오기(여행지 정보만, 사진·동영상 제외)
  - GitHub 암호화 동기화: 저장소 `e0ruv/enp-travel` · 파일 `data/travel.enc.json` · PIN `6160` · PBKDF2-SHA256(150,000) + AES-GCM. 토큰·PIN은 브라우저에만 저장되고, 삭제 표시(`del`)까지 병합한다. **사진·동영상은 용량이 커서 동기화·JSON에 포함하지 않고 이 기기에만 보관**
- **디자인**: 애플 리퀴드 글래스, 다크(기본)/라이트 모드 토글(상단 버튼·설정), Apple 시스템 폰트 스택, 390px 모바일 ~ 1440px 데스크톱(2단 레이아웃)
- **PWA**: `manifest.webmanifest`, 아이콘(192/512/maskable/apple-touch/favicon), 서비스 워커 오프라인 캐시(`enp-travel-v5`, 지도 SVG 포함)

## 기본 데이터

처음 실행하면 아래 24곳이 들어 있다. 모두 영어 표기이며 사용자가 수정·삭제할 수 있다.

- 다녀온 곳 (`visited`, 5곳): `2016 Japan · Sapporo`, `2018 Japan · Osaka`, `2018 Taiwan · Taipei`, `2024 Japan · Tokyo`, `2025 Turkey · Istanbul` (추가순: Sapporo → Osaka → Taipei → Tokyo → Istanbul)
- 가고 싶은 곳 (`wishlist`, 19곳 · 날짜 `미정`): Japan — Okinawa, Fukuoka / China — Shanghai, Chongqing / Hong Kong — Hong Kong / United States — New York, Los Angeles, Las Vegas / Spain — Barcelona, Madrid / United Kingdom — London / Russia — Moscow / France — Paris / Italy — Rome, Milan / Canada — Toronto, Vancouver / Indonesia — Bali / Singapore — Singapore

시드 항목은 고정 시각(`slot`)으로 저장되므로 다른 기기에서 지운 기록(삭제 표시)이 항상 이기고 되살아나지 않는다. 시드 개정 번호(`seedRev`, 현재 3)를 저장해 두어, 기존 사용자의 브라우저에는 기록·사진을 그대로 둔 채 새로 추가된 시드(Osaka, rev 2)만 합쳐 넣고, 예전 저장본의 `Japan` 권역(`japan`)은 `asia`로 보정한다. 한 번 합친 뒤에는 지운 시드가 다시 살아나지 않는다.

## 파일

```
index.html            화면 구조 (대시보드·목록·추가/수정 시트·상세/갤러리·라이트박스·설정)
css/style.css         여행 에디토리얼 다크/라이트 테마 (보딩패스 티켓·스탬프·세계지도 레이어)
js/app.js             상태·IndexedDB·사진 압축·동영상 포스터·라이트박스·테마·GitHub 암호화 동기화
sw.js                 서비스 워커
manifest.webmanifest  PWA 매니페스트
icons/                icon.svg + PNG 아이콘 일체 + world-dots.svg (점선 세계지도)
data/.gitkeep         data/travel.enc.json 이 올라갈 자리
work/                 (gitignore) 아이콘 생성 스크립트·Playwright 검증·스크린샷
```

## GitHub Pages 배포 메모

1. 저장소 `e0ruv/enp-travel` 생성 (public)
2. 이 폴더를 `main`에 푸시
3. `Settings → Pages → Deploy from a branch: main / (root)` → `https://e0ruv.github.io/enp-travel/`
4. 설정 시트에 Fine-grained PAT(`e0ruv/enp-travel` Contents: Read and write) + PIN `6160` 입력

## 검증

Playwright(Chromium) 로컬 서버 검증: `work/verify.py` 127/127 통과, `work/verify_sync.py` 18/18 통과, 콘솔/페이지 에러 0건. (2026-12-16 노선 표시·Osaka 시드·동영상·권역 통합 후 재검증)

- 초기 24곳(Osaka 포함, Sapporo 다음·Taipei 앞)·영어 표기·연도 배지·`미정` 19곳, 국기 이미지 24/24 로드(flagcdn, jp·tw·tr·cn·hk·us·es·gb·ru·fr·it·ca·id·sg 매칭)
- 상태 필터(24/19/5), 권역 필터(유럽 7·아시아 12 등 · 일본 분리 없음), 검색(영문·한글 별칭), 정렬(다녀온 날짜순 → Istanbul→Tokyo→Osaka→Taipei→Sapporo)
- 원탭 상태 전환(오늘 날짜 자동 `2026.12`), 추가(Lisbon·Portugal 검색 선택·2028 예정·★5), 프리셋 추가(Kyoto, Nara · 2023.04), 수정, 삭제
- 상단 항로 표시: `SEOUL`(ICN) ──→ `?`(TBD), 트랙 아래 17% 없음(링에 21%)
- 새로고침 유지(localStorage + IndexedDB), 사진 3장 업로드→WebP 1600px 압축·썸네일·IndexedDB 저장, 사진 삭제, 전체화면 라이트박스(다음/이전/키보드/Esc), 가고 싶은 곳 사진, 📷 N 뱃지, 새로고침 후 사진 유지
- 기존 저장본(23곳·seedRev 없음·region japan)에 Osaka 머지·아시아 보정, 기존 메모·사진 유지, 지운 Osaka는 새로고침 후에도 부활 안 함
- 동영상: WebM/MP4 업로드→첫 프레임 WebP 포스터·원본 Blob IndexedDB 저장·▶ 배지·재생시간·용량 토스트, 깨진 파일은 기본 아이콘 폴백, 라이트박스 `<video controls playsinline>` 재생·이전/다음 시 pause·닫기 시 소스 해제, 스텁 ▶ 배지, 여행지 삭제 시 동영상·사진 함께 삭제
- JSON 내보내기/불러오기, 모두 초기화, 다크↔라이트, 390px·1440px 가로 넘침 없음
- GitHub 동기화: 가짜 API로 PUT 암호문 형식·평문 미포함·PIN 6160 복호화·자동 디바운스 푸시·새 기기 복원·틀린 PIN 오류·저장소 404 오류 검증
