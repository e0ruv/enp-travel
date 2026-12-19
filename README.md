# enp travel — 여행 버킷리스트

enp님 전용 여행 버킷리스트 웹앱. 다녀온 곳과 가고 싶은 곳을 **실제 국기 이미지 · 나라 · 도시 · 연도**와 함께 모으고, 여행지 카드를 누르면 **여행 사진 갤러리**가 열린다.

라이브: https://e0ruv.github.io/enp-travel/ (GitHub Pages, `main` / root — 2026-12-16 활성화·HTTP 200 확인)

## 여행 감성 디자인 (Travel Editorial)

금융 대시보드가 아니라 **여권과 보딩패스**처럼 보이도록 잡았다.

- **색**: 다크 = 깊은 미드나잇 오션 네이비 + 선셋 앰버/골드 + 에메랄드 · 라이트(여권 종이) = 따뜻한 오프화이트 + 잉크 네이비 + 테라코타/스탬프 레드
- **배경**: Natural Earth 110m 육지 폴리곤을 2.6° 격자로 샘플링해 만든 **점선 세계지도**(`icons/world-dots.svg`, 2,290개 점 · 31KB)를 CSS 마스크로 깔고, 그 위에 은은한 **항로 곡선**(인라인 SVG 점선 3줄)과 대기광을 얹었다.
- **타이포**: 전부 애플 시스템 폰트 스택(`-apple-system, BlinkMacSystemFont, SF Pro Display/Text, Apple SD Gothic Neo, Pretendard, system-ui`). 웹폰트는 쓰지 않고, 숫자는 `tabular-nums`로 고정폭. 마이크로 라벨은 대문자 + 자간.
- **상단 = 여권 헤더 (숫자 없음)**: `ENP PASSPORT` + 오늘 날짜, 그 아래 항로 — 왼쪽 `SEOUL`(`ICN`), 점선 위를 **비행기 아이콘이 다녀온 비율 위치까지** 날아가는 트랙, 오른쪽 `?`(`TBD`, 도착지 미정). 맨 아래 `NEXT GATE` 줄에서 다음 목표 하나만 보여 준다. 방문 수·진행률·완주율 링·통계 칸은 두지 않는다.
- **예상 경비 가로 탭 (ENP PASSPORT 카드와 목록 사이)**: 작고 가로로 긴 단일 바. 접힘 상태에서는 왼쪽 `예상 경비 · TRAVEL BUDGET`, 오른쪽 `남은 총액 4,140만 원 ⌄`만 한 줄로 보이고, 누르면 아래로 부드럽게 펼쳐져 전체 예상 경비 / 다녀온 곳 차감 / 남은 총액 요약과 20개 도시 목록(`도시 · 일정 · 추천 시기(X월 중순) · 금액`)이 나온다. `다녀옴`인 도시는 취소선 + 흐리게 + `다녀옴 ✓`로 구분한다.
- **목록 = 보딩패스 티켓 (레퍼런스 항공권 구조)**
  - 맨 위 **컬러 헤더 띠**가 메인과 스텁을 한 줄로 잇는다: `✈ ENP AIRLINES` · `BOARDING PASS` · (스텁 칸) `BOARDING PASS`. 다녀온 곳은 에메랄드→골드, 가고 싶은 곳은 앰버 톤.
  - **왼쪽 `FROM` / 큰 `ICN` / `SEOUL`**, 가운데 **점선 호 + 비행기 아이콘**, 오른쪽 **`TO` / 큰 공항 코드(`CTS`·`NRT`·`IST`…)** / **국기 + 영문 도시명**. 도시 코드는 도시 이름에서 자동으로 만들고, 항목에 `code`(예: Osaka·Kyoto → `KIX`)가 있으면 그 값을 쓴다.
  - 그 아래 정보 줄: `PASSENGER` **ENP** · `COUNTRY` · `YEAR`(`2016` / `2028 예정` / `미정`) · `REGION` · `MEDIA`(`📷 N`, `🎬 N`). 우선순위 ★4~5는 맨 오른쪽에 별로만 표시. 메모·목표 시기·예산은 한 줄 메타로.
  - 절취선 바로 왼쪽에 **세로 바코드**, 오른쪽 스텁에는 미니 `ICN ┄ 코드` · `BOARDED`/`WISHLIST` · 연도 또는 `TBD` · `PAX ENP` · **가로 바코드** · 원탭 체크/수정/삭제 버튼.
  - 카드 자체에 방문 수·남은 수 같은 카운트는 두지 않고, 필터 탭과 권역 칩도 숫자 없이 라벨만. Japan도 다른 아시아 국가와 같은 `아시아` 권역으로 묶는다.
- **상세 = 여권 페이지**: 국기·도시 타이포·배지, `PASSPORT STAMP · 2024.04` 점선 위에 크게 찍힌 원형 스탬프.
- 헤더는 로고 아이콘 없이 `enp travel` 타이포만 남겼다.

## 기능

- **상단 여권 헤더**: 여권 브랜드·오늘 날짜, 항로 진행 트랙(`SEOUL ICN ──→ ? TBD`), 다음 목표(`NEXT GATE`).
- **예상 경비 탭**: 20개 가고 싶은 도시의 예상 경비(만 원)·일정·추천 시기(모두 중순)가 도시 항목(`state.items`)의 `budgetManwon`·`stayLabel`·`bestMonth` 필드로 붙어 있다. **남은 총액 = `status === 'wishlist'`인 항목의 금액 합계**라서 목록에서 어느 도시를 `다녀옴`으로 바꾸면 그 금액만큼 즉시 빠진다(예: Osaka 65만 → 4,140만 원에서 4,075만 원, Kyoto 65만 → 4,075만 원, Hong Kong 140만 → 4,010만 원). 펼친 패널에서 전체 합계 / 차감액(−) / 남은 총액을 함께 보여 준다. 가격이 없는 도시(사용자가 새로 추가한 곳 등)는 합계에서 제외된다.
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
  - 사진·동영상 여러 개 업로드 — `사진 · 영상` 버튼은 `<label for="photoInput">`에 화면 밖 1px(sr-only `.photo-input-sr`) `<input type="file" accept="image/*,video/*" multiple>`를 **직접 연결**한다(JS `.click()` 중계 제거 → iOS Safari·홈 화면 PWA에서 선택 후 체크/완료가 확실히 동작). 처리 중에는 label `.is-disabled` + `aria-disabled` + `tabindex=-1` + input `disabled`로 잠그고, 키보드 Enter/Space로도 선택기가 열린다.
  - 업로드 힌트: "한 번에 10~15개씩 나눠 올리면 아이폰에서도 빠르고 안정적이에요 · 아이폰 사진 선택창의 '옵션 → 현재 상태'를 고르면 변환 없이 원본 형식 그대로 빨리 올라가요."
  - 사진 → **압축·변환 없이 원본 파일 형태·크기 그대로** IndexedDB에 저장(`full` = 원본 File, `size`·`mime`·`name` 원본 값, `w`·`h` 원본 해상도). 목록 표시용 **썸네일(최대 600px WebP, 미지원 시 JPEG)** 만 따로 뽑아 두고, HEIC처럼 브라우저 캔버스가 못 여는 이미지는 `thumb: null`·`w/h: 0`으로 두고 원본만 저장한다(그리드는 `thumb || full` 사용, 그것도 못 그리면 카메라 기본 아이콘으로 대체). 라이트박스는 원본 해상도 그대로.
  - 동영상(`.mp4` `.mov` `.webm` 등) → **원본 Blob 그대로** IndexedDB에 저장(용량 안내 표시). `<video muted playsinline preload="metadata">`로 0.1초 부근 첫 프레임을 캔버스로 읽어 **WebP 포스터 썸네일**을 만들고(타임아웃 4초 · ObjectURL은 끝난 뒤 100ms에 해제), 뽑지 못하면 깔끔한 비디오 아이콘으로 폴백
  - 대량 업로드(47개 등) 안전장치: `#photoInput` value는 저장이 끝난 뒤(`finally`) 비움 · `idb.photoPut`은 `{ ok, reason }` 반환(`QuotaExceededError`·`DataCloneError` 구분)하고 **실제 저장(ok === true)된 항목만** `photos`·카운트에 반영 · 실패 시 `Blob.slice` 복사본으로 한 번 더 시도 · 용량 초과 토스트 "기기 저장 공간이 부족해요 · 영상을 줄이거나 나눠 올려 주세요" · 파일 사이 `setTimeout(0)` 양보로 `#photoBusy` 진행률 `(i/총)` 실시간 갱신 · 15개 이상이면 8개마다 중간 `renderPhotos()`(이미 저장된 항목은 IndexedDB에 유지) · `drawToBlob` 캔버스는 결과를 받는 즉시 `width/height = 0`으로 해제 · 그리드 썸네일 `loading="lazy" decoding="async"`, 10번째 이후 `fetchpriority="low"`, ObjectURL은 `photoUrlCache`로 재사용
  - 3열 그리드: 동영상 썸네일에는 `▶` 재생 배지와 재생시간, 사진 탭 → **전체화면 라이트박스**(이전/다음 버튼, ←/→ 키, 모바일 스와이프, 카운터, Esc/닫기). 동영상은 `<video controls playsinline>`로 바로 재생하고 다른 미디어로 넘기면 이전 영상은 `pause()`
  - 미디어별 삭제(×) · 여행지 삭제 시 그 여행지의 사진·동영상도 함께 삭제
  - 가고 싶은 곳에도 참고/캡처 사진·동영상 업로드 가능, 목록 카드에 `📷 N` / `🎬 N` 배지
- **저장 & 동기화**:
  - `localStorage` 즉시 저장 + `IndexedDB` 백업(`enp-travel` DB: `kv`, `photos`)
  - JSON 내보내기/불러오기(여행지 정보만, 사진·동영상 제외)
  - GitHub 암호화 동기화: 저장소 `e0ruv/enp-travel` · 파일 `data/travel.enc.json` · PIN `6160` · PBKDF2-SHA256(150,000) + AES-GCM. 토큰·PIN은 브라우저에만 저장되고, 삭제 표시(`del`)까지 병합한다. **사진·동영상은 용량이 커서 동기화·JSON에 포함하지 않고 이 기기에만 보관**
- **디자인**: 애플 리퀴드 글래스, 다크(기본)/라이트 모드 토글(상단 버튼·설정), Apple 시스템 폰트 스택, 390px 모바일 ~ 1440px 데스크톱(2단 레이아웃)
- **PWA**: `manifest.webmanifest`, 아이콘(192/512/maskable/apple-touch/favicon), 서비스 워커 오프라인 캐시(`enp-travel-v9`, 지도 SVG 포함)

## 기본 데이터

처음 실행하면 아래 25곳이 들어 있다. 모두 영어 표기이며 사용자가 수정·삭제할 수 있다.

- 다녀온 곳 (`visited`, 5곳): `2016 Japan · Sapporo`, `2018 Japan · Osaka`, `2018 Taiwan · Taipei`, `2024 Japan · Tokyo`, `2025 Turkey · Istanbul` (추가순: Sapporo → Osaka → Taipei → Tokyo → Istanbul)
- 가고 싶은 곳 (`wishlist`, 20곳 · 날짜 `미정`): **Osaka 65만·4박5일·8월 중순 (공항 코드 `KIX`) / Kyoto 65만·4박5일·8월 중순 (공항 코드 `KIX`)** / Okinawa 130만·4박5일·5월 중순 / Fukuoka 130만·4박5일·1월 중순 / Shanghai 150만·4박5일·3월 중순 / Chongqing 120만·4박5일·3월 중순 / Hong Kong 140만·4박5일·5월 중순 / New York 310만·4박6일·1월 중순 / Los Angeles 250만·4박6일·3월 중순 / Las Vegas 320만·4박6일·5월 중순 / Barcelona 260만·4박6일·1월 중순 / London 300만·4박6일·1월 중순 / Moscow 160만·4박5일·1월 중순 / Paris 300만·3박5일·1월 중순 / Rome 260만·4박6일·1월 중순 / Milan 250만·4박6일·10월 중순 / Toronto 330만·4박6일·5월 중순 / Vancouver 270만·4박6일·3월 중순 / Bali 150만·3박4일·2월 중순 / Singapore 180만·4박5일·5월 중순 — **20곳 합계 4,140만 원** (Osaka + Kyoto 130만을 65만+65만으로 분리)

시드 항목은 고정 시각(`slot`)으로 저장되므로 다른 기기에서 지운 기록(삭제 표시)이 항상 이기고 되살아나지 않는다. 시드 개정 번호(`seedRev`, 현재 6)를 저장해 두어, 기존 사용자의 브라우저에는 기록·사진·visited 상태를 그대로 둔 채 새로 추가된 시드(Osaka rev 2, Osaka(wish)·Kyoto rev 6)만 합쳐 넣고, 예전 저장본의 `Japan` 권역(`japan`)은 `asia`로 보정한다. 한 번 합친 뒤에는 지운 시드가 다시 살아나지 않는다.

- **예상 경비 마이그레이션**: 기존 저장본·동기화 항목에 `budgetManwon`·`stayLabel`·`bestMonth`가 비어 있으면 시드 id 기준으로 그 값만 안전하게 채운다(사용자가 고친 금액·일정·시기·메모·상태·사진은 건드리지 않음).
- **Madrid 제거**: 사용자가 적은 목록에 없던 `seed-madrid`는 기본 목록에서 빠졌고, 기존 저장본·동기화·예전 JSON에 남아 있으면 마이그레이션에서 지운 뒤 삭제 표시(`del['seed-madrid']`)를 남겨 다시 살아나지 않게 한다.
- **Osaka + Kyoto 분리**: `seed-osaka-kyoto`(130만)는 기본 목록에서 빠지고 기존 저장본·동기화에 남아 있으면 지운 뒤 `del['seed-osaka-kyoto']`를 남긴다. 대신 가고 싶은 곳에 `seed-osaka-wish`(`Osaka`, 65만·4박5일·8월 중순·`KIX`)와 `seed-kyoto`(`Kyoto`, 65만·4박5일·8월 중순·`KIX`)가 추가됐다(합계 4,140만 원 유지). 다녀온 `2018 Japan · Osaka`(`seed-osaka`, visited)는 그대로다.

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

Playwright(Chromium) 검증: `work/verify_upload.py` ALL PASS (2026-12-19, 대량 업로드·원본 저장·캐시 v9): 사진 40 + 동영상 7 = 47개 한꺼번에 업로드 → 그리드 47개(영상 7) · `여행 사진 · 영상` `47개` · IndexedDB 47건(사진 40장 원본 크기·MIME·원본 해상도 일치, 썸네일 600px WebP, 동영상 포스터 WebP 7/7) · 토스트 `사진 40장 · 동영상 7개(251KB)를 추가했어요` · 새로고침 후 47건 원본 그대로 유지 · 1장 더 추가 48개 · 콘솔/페이지 에러 0건 / 진행률 `(1/47)`→`(47/47)` 47단계 UI 반영 · 업로드 중 rAF 100여 회 · 8·16·24·32·40 중간 repaint · 처리 중 label/input 잠금·종료 후 해제 · 캔버스 47개 모두 0×0 · 동영상 `preload=metadata` · ObjectURL 해제 110~140ms / label 탭·키보드 Enter로 파일 선택기 열림 · QuotaExceeded 시 성공분만 반영 + 안내 토스트(2개 저장 후 초과 · 첫 파일부터 초과 0장) · DataCloneError 1회 → slice 복사본 재시도로 저장·재생·새로고침 유지 · 디코딩 불가 HEIC 더미는 `thumb:null`·`w/h:0`·원본 그대로 저장 + 카메라 기본 아이콘, 같이 올린 JPG 정상. 회귀: `work/verify_split.py` ALL PASS(캐시 v9에서도 Osaka·Kyoto 분리·4,140만 원 등 유지). 라이브 `https://e0ruv.github.io/enp-travel/` (`work/live_upload.py`) ALL PASS (2026-12-19 12-19 배포 `cb1ed30`, HTTP 200 · `app.js?v=9`·`style.css?v=9` · SW 캐시 `enp-travel-v9` · 25곳·4,140만 원 유지 · 47개 혼합 업로드 그리드/IndexedDB 47건·원본 크기 유지 · 새로고침 후 47건 · label 탭 선택기 → 48개 · 콘솔 에러 0건).

Playwright(Chromium) 로컬 서버 검증: `work/verify_split.py` 170/170 ALL PASS (2026-12-19, Osaka + Kyoto → Osaka·Kyoto 분리·캐시 v8: 25곳(다녀옴 5 + 가고 싶음 20) · `Osaka + Kyoto` 없음 · `Osaka`/`Kyoto` 각 65만·4박5일·8월 중순·`KIX` · 접힘 `4,140만 원`·펼침 20행 · Osaka 다녀옴 → `4,075만 원` · Kyoto까지 → `4,010만 원` · rev5 저장본에서 `seed-osaka-kyoto` 제거·`del` 표시·두 시드 머지·부활 방지 · 넘침 없음 390/1440), 이전 `work/verify_osaka_kyoto.py` 132/132 ALL PASS (2026-12-19, Osaka + Kyoto 추가·캐시 v7: 접힘 `4,140만 원` · 펼침 19행 · `Osaka + Kyoto · 4박5일 · 8월 중순 · 130만 원` · 다녀옴 토글 → `4,010만 원` · rev4 저장본 머지·삭제 표시 부활 방지 · 카드 `KIX`·`OSAKA + KYOTO` 넘침 없음 390/360/1440), `work/verify.py` 127/127 통과, `work/verify_sync.py` 18/18 통과, `work/verify_budget.py` ALL PASS(2026-12-18 시점), 콘솔/페이지 에러 0건. (2026-12-18 예상 경비 탭·Madrid 제거 후 `verify_budget.py`: 모바일 390·데스크톱 1440에서 접힘 `4,010만 원` · 펼침 18개 도시(일정·`X월 중순`·금액) · 홍콩 다녀옴 → `3,870만 원` 즉시 차감·되돌리기 · 수정 저장 시 필드 보존 · 새로고침 유지 · 마이그레이션(기존 저장본에 Madrid·예산 필드 없음 → Madrid 삭제 표시·예산 병합·메모/커스텀 항목 유지)·예전 JSON 불러오기 검증)

- (2026-12-16 `verify.py` 시점, 당시 24곳) 초기 24곳(Osaka 포함, Sapporo 다음·Taipei 앞)·영어 표기·연도 배지·`미정` 19곳, 국기 이미지 24/24 로드(flagcdn, jp·tw·tr·cn·hk·us·es·gb·ru·fr·it·ca·id·sg 매칭)
- 상태 필터(24/19/5), 권역 필터(유럽 7·아시아 12 등 · 일본 분리 없음), 검색(영문·한글 별칭), 정렬(다녀온 날짜순 → Istanbul→Tokyo→Osaka→Taipei→Sapporo)
- 원탭 상태 전환(오늘 날짜 자동 `2026.12`), 추가(Lisbon·Portugal 검색 선택·2028 예정·★5), 프리셋 추가(Kyoto, Nara · 2023.04), 수정, 삭제
- 상단 항로 표시: `SEOUL`(ICN) ──→ `?`(TBD), 트랙 아래 17% 없음(링에 21%)
- 새로고침 유지(localStorage + IndexedDB), 사진 3장 업로드→WebP 1600px 압축·썸네일·IndexedDB 저장, 사진 삭제, 전체화면 라이트박스(다음/이전/키보드/Esc), 가고 싶은 곳 사진, 📷 N 뱃지, 새로고침 후 사진 유지
- 기존 저장본(23곳·seedRev 없음·region japan)에 Osaka 머지·아시아 보정, 기존 메모·사진 유지, 지운 Osaka는 새로고침 후에도 부활 안 함
- 동영상: WebM/MP4 업로드→첫 프레임 WebP 포스터·원본 Blob IndexedDB 저장·▶ 배지·재생시간·용량 토스트, 깨진 파일은 기본 아이콘 폴백, 라이트박스 `<video controls playsinline>` 재생·이전/다음 시 pause·닫기 시 소스 해제, 스텁 ▶ 배지, 여행지 삭제 시 동영상·사진 함께 삭제
- JSON 내보내기/불러오기, 모두 초기화, 다크↔라이트, 390px·1440px 가로 넘침 없음
- GitHub 동기화: 가짜 API로 PUT 암호문 형식·평문 미포함·PIN 6160 복호화·자동 디바운스 푸시·새 기기 복원·틀린 PIN 오류·저장소 404 오류 검증
