# 곽템픽 (@kwaktempick) 링크 모음

영상·블로그에서 본 **번호**를 눌러 상품을 확인하는 모바일 퍼스트 정적 페이지입니다.
외부 라이브러리·프레임워크 없이 파일 4개(`index.html` · `styles.css` · `app.js` · `products.json`)로 동작하고, 웹폰트만 CDN(Pretendard · 나눔명조)에서 불러오며 막히면 시스템 폰트로 대체됩니다.

- 주소: https://kwaktempick.pages.dev (Cloudflare Pages 무료 프로젝트 `kwaktempick`)
- 정본 저장소: https://github.com/dolseok890/kwaktempick-links (공개)

## 디자인 톤

라이프스타일·여행 편집샵 느낌의 따뜻한 종이 질감 톤입니다. (파란 SaaS 버튼·그라데이션 없음)

| 토큰 | 값 | 쓰임 |
| --- | --- | --- |
| `--bg` | `#FAF8F4` | 린넨 크림 배경 |
| `--bg-soft` | `#F3EEE5` | 대가성 안내 박스·썸네일 베이지 |
| `--surface` | `#FFFFFF` | 카드 |
| `--ink` | `#24211D` | 에스프레소 차콜 본문 |
| `--muted` | `#756E65` | 웜 그레이 보조 텍스트 |
| `--line` | `#EAE4D9` | 얇은 테두리·구분선 |
| `--green` | `#2F5241` | 딥 포레스트 포인트(번호 배지·버튼 선·크레스트) |
| `--terra` | `#B95F3D` | 절제된 테라코타 포인트(카테고리 태그·작은 점) |

- 제목 `곽템픽`·`상품 링크`는 나눔명조 세리프, 본문은 Pretendard.
- 번호 배지는 `No.01` 형태의 작은 태그, 버튼 `네이버에서 보기 →`은 딥그린 라인 버튼(hover·누름 시 채워짐).
- 썸네일은 베이지 박스 위 얇은 선 일러스트(비행기·플러그·패딩슈즈·공병), 실제 상품 이미지가 생기면 `image`로 교체됩니다.

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 화면 골격. 상단 대가성 공식 문구·헤더·검색창·카테고리 탭(전체·여행·생활용품)·카드 목록·하단 안내 |
| `styles.css` | 색·타이포·카드·탭 스타일, `max-width: 520px` 단일 열 반응형 |
| `app.js` | `products.json`을 읽어 번호별 카드로 그림. 카테고리 탭(`category`)·번호/키워드 검색, 썸네일 SVG 일러스트, 빈 화면 안내 |
| `products.json` | **상품 데이터(여기만 고치면 됩니다)** |
| `_headers` | Cloudflare Pages 응답 헤더(캐시 방지 등) |
| `404.html` | 없는 주소로 들어왔을 때 안내 |

## 상품 추가·수정 — `products.json`

`products` 배열에 항목을 하나 더하면 번호 배지·검색·개수가 자동으로 늘어납니다.

```json
{
  "id": 5,
  "title": "상품 이름",
  "price": 19900,
  "checkedAt": "2027.01.02",
  "url": "https://naver.me/XXXX",
  "tag": "태그",
  "category": "travel",
  "icon": "travel | adapter | shoes | bottle | default",
  "image": null,
  "keywords": ["검색어1", "검색어2"]
}
```

- `id` — 화면에 보이는 **번호 배지**(`No.05`)이자 번호 검색 값. 겹치지 않게 올려 씁니다.
- `price` — 숫자(원). 화면에는 `19,900원`으로 표시됩니다. `priceText`를 넣으면 그 문구를 그대로 씁니다.
- `checkedAt` — 확인일. 화면에는 `2027.01.02 확인`으로 표시됩니다.
- `url` — 네이버 쇼핑 커넥트 단축 링크(`https://naver.me/...`). 버튼은 새 창으로 열리고 `rel="noopener noreferrer sponsored"`가 붙습니다.
- `category` — **상단 탭 분류**. `travel`(여행) 또는 `living`(생활용품). 이 값만 지정하면 해당 탭에 자동으로 들어가고, `전체` 탭에는 항상 모든 상품이 보입니다. 탭에 상품이 하나도 없으면 `곧 생활용품 추천이 올라와요.` 같은 빈 화면 안내와 `전체 보기` 버튼이 나옵니다.
- `icon` — 썸네일 선 일러스트: `travel`(종이비행기) · `adapter`(플러그) · `shoes`(패딩슈즈) · `bottle`(공병) · `default`(쇼핑백). 없으면 `category`가 그림 이름과 같을 때 그 그림(`travel`), 그 밖에는 `default`(쇼핑백)로 표시됩니다.
- `image` — 로컬에 실제 상품 이미지가 있을 때만 `"assets/파일명.jpg"`처럼 넣습니다. `null`이면 `icon` 일러스트로 표시됩니다. 이미지 로드에 실패하면 자동으로 일러스트로 돌아갑니다.
- `keywords` — 상품명에 없는 검색어(예: `돼지코`, `홋카이도`).

> 새 탭을 늘리려면 `index.html`의 `.tabs`에 `<button role="tab" id="tab-<값>" data-tab="<값>">이름</button>`을 하나 더하면 됩니다(탭 이름은 버튼 글자를 그대로 씁니다).

> ⚠️ 상단 대가성 문구(`이 페이지는 네이버 쇼핑 커넥트 활동의 일환으로, 판매 발생 시 수수료를 제공받습니다.`)와 카드 버튼, 하단 안내 문구는 지우지 마세요.

## 로컬 미리보기

```bash
cd kwaktempick-links
python3 -m http.server 8787
# 브라우저에서 http://127.0.0.1:8787/
```

`?q=1` 또는 `#1`로 들어오면 1번 상품만 보이게 검색어가 미리 채워집니다.
`?tab=travel` · `?tab=living`으로 들어오면 해당 탭이 선택된 채로 열리고, 탭을 누르면 주소에도 바로 반영됩니다(전체 탭은 `tab` 파라미터 없음). 검색어와 탭은 함께 적용됩니다.

## 배포 — Cloudflare Pages

GitHub `main` 브랜치에 푸시하면 Cloudflare Pages가 자동으로 다시 배포합니다(빌드 명령 없음, 출력 디렉터리 `/` 또는 비움).

처음 한 번만 대시보드에서 연결:

1. https://dash.cloudflare.com → 왼쪽 **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. GitHub 계정 `dolseok890` 권한 승인 → 저장소 **`kwaktempick-links`** 선택 → **Begin setup**
3. 프로젝트 이름 **`kwaktempick`**, 프로덕션 브랜치 **`main`**, Framework preset **None**, 빌드 명령 비움, 빌드 출력 디렉터리 `/`(또는 비움) → **Save and Deploy**
4. 1분 안에 https://kwaktempick.pages.dev 공개

API로 바로 올리려면(토큰은 vault 비밀값 `CLOUDFLARE_API_TOKEN`, 작업공간의 `tools/kwaktempick_deploy_pages.py`):

```bash
CLOUDFLARE_API_TOKEN="$CLOUDFLARE_API_TOKEN" python3 tools/kwaktempick_deploy_pages.py
```

이 프로젝트는 Direct Upload 방식으로 만들어져 있어서, Git에 푸시하는 것만으로는 자동 배포되지 않습니다. 상품을 고친 뒤에는 위 명령으로 다시 올리거나, Cloudflare 대시보드에서 Git 연결 프로젝트를 새로 만들어 주세요.
