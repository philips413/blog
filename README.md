# 슬기로운 .dev생활

Hugo로 만든 개인 블로그입니다. 단정한 개발 블로그 스타일의 자체 테마(`workbench`)를 쓰고, GitHub Pages로 배포합니다.

- 사이트: https://philips413.github.io
- 원본 저장소: `philips413/blog` (이 저장소)
- 배포 저장소: `philips413/philips413.github.io` (`public/` 서브모듈)

## 폴더 구조

| 경로 | 내용 |
|---|---|
| `content/post/<분류>/` | 글(마크다운). 예: `content/post/essay/essay_2024040701.md` |
| `content/about.md` | 소개 페이지 |
| `assets/images/` | 글에 넣는 이미지 |
| `themes/workbench/` | 블로그 테마(레이아웃·CSS·JS·아이콘) |
| `hugo.toml` | 사이트 설정(제목, 메뉴, 숨김 규칙 등) |
| `public/` | 빌드 결과. 배포 저장소(서브모듈)라 직접 고치지 않음 |
| `scripts/` | 점검·이미지 생성 스크립트 |
| `deploy.sh` | 배포 스크립트 |

## 준비물

- [Hugo](https://gohugo.io/) (extended 아님, 0.147 이상)
- Python 3.11 이상 (점검 스크립트)
- Git Bash (Windows) 또는 일반 터미널(Mac·Linux)
- (선택) [GitHub CLI `gh`](https://cli.github.com/): 배포 완료까지 기다려 확인할 때

처음 받았을 때는 서브모듈도 받아야 합니다.

```bash
git clone --recurse-submodules https://github.com/philips413/blog.git
cd blog
git -C public checkout master
```

## 로컬에서 보기

```bash
hugo server -D --renderToMemory
```

http://localhost:1313 에서 확인합니다. 글·테마를 고치면 자동으로 새로고침됩니다.

> `--renderToMemory`를 꼭 붙이세요. 빼면 개발용 결과물이 `public/`(배포 폴더)을 덮어씁니다.

## 글 쓰기

새 글은 `content/post/<분류>/` 아래에 만듭니다.

```bash
hugo new content post/essay/essay_20261117.md
```

머리말 예시:

```yaml
---
title: "[에세이] 제목"
date: 2026-11-17
categories: ["에세이"]
tags: ["에세이"]
series: []
---
```

> 이 블로그는 초안까지 포함해서(`hugo -D`) 빌드합니다. 그래서 `draft: true`인 글도 배포하면 **공개됩니다**. 공개하지 않을 글은 아래 "글 숨기기"를 쓰세요.

### 이미지 넣기

1. 이미지를 `assets/images/` 아래에 둡니다. 예: `assets/images/2026/retro-01.jpg`
2. 글에서 경로만 적습니다. 앞에 `/`를 붙여도 됩니다.

```markdown
![회고 사진](images/2026/retro-01.jpg)
![회고 사진](/images/2026/retro-01.jpg "마우스를 올리면 보이는 제목")
```

- 빌드할 때 `/images/...` 주소로 함께 올라가고, 가로·세로 크기와 지연 로딩이 자동으로 붙습니다.
- 외부 이미지 주소(`https://...`)는 그대로 쓸 수 있습니다.
- 경로를 잘못 적으면 빌드 때 `WARN 이미지를 찾을 수 없음` 경고가 뜨고, 배포 점검에서도 멈춥니다.
- 마크다운 `![]()` 문법에만 적용됩니다. HTML `<img>` 태그는 그대로 출력됩니다.

### 사진 모자이크

사진 여러 장을 크기가 다른 칸에 맞물려 보여 줍니다. 사진을 `assets/` 아래 폴더 하나에 모으고 글에 한 줄을 적습니다.

```markdown
{{</* mosaic dir="images/2026/family" */>}}
```

사진마다 설명을 붙이려면 같은 폴더에 `captions.yaml`을 둡니다. 설명이 없는 사진은 파일 이름만 보입니다.

```yaml
01.jpg: 아침 산책길
02.jpg: 바닷가 오후
```

- 순서는 파일 이름순입니다. 앞에 `01`, `02`처럼 번호를 붙이면 순서를 정하기 쉽습니다.
- 칸 크기는 빌드할 때 사진 비율로 정합니다. 첫 사진은 2×2, 가로로 긴 사진(1.6:1 이상)은 2칸 너비, 세로 사진(3:4 이하)은 2칸 높이입니다. 빈칸은 뒤 사진이 당겨와 메우고, 마지막 줄이 비면 그 줄 마지막 사진을 넓힙니다.
- 마우스를 올리면 칸이 떠오르며 설명이 보이고, 클릭하면 원본 미리보기가 열립니다. ←/→ 키(휴대폰은 옆으로 밀기)로 넘기고 Esc나 바깥을 눌러 닫습니다.
- 목록에는 최대 720px로 줄인 사진(JPG·PNG만)을, 미리보기에는 원본을 씁니다.
- 데스크톱은 4열, 휴대폰은 2열입니다. 폴더가 비었거나 경로가 틀리면 빌드 때 `WARN 모자이크 사진이 없음` 경고가 뜹니다.
- 대표 이미지를 따로 정하지 않은 글은 모자이크 첫 사진(원본)이 썸네일이 됩니다.

### 대표 이미지(글 목록 썸네일)

글 목록(홈, 모든 글, 카테고리·태그·시리즈)에서 이미지가 있는 글은 줄 끝에 작은 사진이 붙습니다.

1. 머리말에 `image:`를 적으면 그 이미지를 씁니다.
2. 없으면 본문의 첫 번째 이미지(마크다운·HTML 모두)를 자동으로 씁니다.
3. 이미지가 없는 글은 사진 없이 글자만 나옵니다.

```yaml
image: images/2026/retro-01.jpg   # assets/images 기준. 외부 주소(https://...)도 가능
```

`assets/` 안의 이미지는 빌드할 때 썸네일 크기(16:9, 192×108)로 잘라 작은 파일을 따로 만들고, 외부 주소는 원본을 그대로 씁니다. 외부 이미지를 불러오지 못하면 썸네일을 숨깁니다. `image:` 경로를 잘못 적으면 빌드 때 `WARN 대표 이미지를 찾을 수 없음` 경고가 뜹니다.

### 시리즈

이어지는 글은 머리말의 `series`에 같은 이름을 적습니다.

```yaml
series: ["AWS EKS 이관"]
```

홈의 시리즈 목록에 편수와 함께 나오고, 글이 2편 이상이면 글 위쪽에 "시리즈의 다른 글"이 날짜순으로 붙습니다.

### 글 숨기기

`hugo.toml`의 `[[cascade]]` 규칙으로 특정 폴더의 글을 사이트에서 뺍니다. 원본 파일은 저장소에 남습니다. 지금은 교회 회의록(`content/post/church/`)이 숨겨져 있습니다.

```toml
[[cascade]]
[cascade.build]
list = "never"
render = "never"
[cascade.target]
path = "/post/church/**"
```

## 배포

`deploy.sh` 하나로 빌드부터 배포 확인까지 합니다. Git Bash에서 블로그 폴더로 이동해 실행하세요.

```bash
./deploy.sh "커밋 메시지"
```

| 사용 예 | 동작 |
|---|---|
| `./deploy.sh "글 수정"` | 빌드 → 점검 → 바뀐 파일 목록 보여주고 확인(y/N) → 커밋·push |
| `./deploy.sh` | 커밋 메시지를 `블로그 업데이트 YYYY-MM-DD HH:MM`으로 자동 지정 |
| `./deploy.sh --dry-run` | 빌드와 점검만 하고 커밋·push는 하지 않음 |
| `./deploy.sh -y "글 수정"` | 확인 질문 없이 바로 커밋·push |
| `./deploy.sh --help` | 도움말 |

스크립트가 하는 일:

1. **사전 확인**: hugo·python 설치, `public/`이 브랜치에 있는지, 원격에 받지 않은 커밋이 없는지 확인합니다.
2. **클린 빌드**: `public/`을 비우고 `hugo -D`로 다시 만듭니다. Hugo 밖에서 따로 올린 `manito/`, `address/`, `wedding/`(모바일 청첩장)은 보존합니다.
3. **점검**: `scripts/check_site.py`로 깨진 링크, 빠진 글, 숨긴 글 노출, 검색 인덱스를 확인합니다. 문제가 있으면 멈춥니다.
4. **확인**: 바뀐 파일 목록을 보여주고 묻습니다. 바뀐 것이 없으면 "올릴 변경이 없습니다"로 끝납니다.
5. **커밋·push**: `public/`(사이트)을 먼저, 그다음 원본 블로그를 올립니다. 원본은 `content`, `assets`, `themes`, `hugo.toml`, `scripts`, `archetypes`, `public`, `deploy.sh`, `.gitattributes`, `.gitignore`, `README.md`만 커밋합니다.
6. **배포 확인**: `gh`가 로그인돼 있으면 GitHub Pages 배포가 끝날 때까지 기다렸다가 결과를 알려줍니다.

멈췄을 때는 `중단:` 뒤에 이유와 해결 방법이 나옵니다. 자주 나오는 경우:

| 메시지 | 해결 |
|---|---|
| 원격에 새 커밋이 N개 있습니다 | 안내된 `git -C <저장소> pull` 실행 후 다시 배포 |
| 브랜치에 있지 않습니다(detached HEAD) | `git -C public checkout master` |
| 점검에서 문제가 나왔습니다 | 위에 나온 깨진 링크·이미지 경로를 고친 뒤 다시 배포 |

> Mac·Linux에서 처음 쓸 때 실행 권한이 없다고 나오면 `chmod +x deploy.sh`를 실행하세요.

## 스크립트

| 스크립트 | 용도 |
|---|---|
| `scripts/check_site.py <빌드 폴더> [content] [--ignore 폴더,...]` | 빌드 결과 점검. 배포 스크립트가 자동으로 실행 |
| `scripts/make_icons.py` | 파비콘(`favicon.ico`, `favicon.svg`)과 휴대폰 홈 화면 아이콘(`apple-touch-icon.png`) 생성 |

아이콘 스크립트는 결과를 `themes/workbench/static/` 아래에 저장합니다. 모양을 바꾸려면 스크립트 안의 도트 배열을 고친 뒤 다시 실행하세요. 표준 라이브러리만 쓰고, 매번 같은 결과가 나옵니다.

## 테마(workbench) 참고

- 화면: 홈은 프로필 카드 → 최근 글 5편 → 시리즈 순서입니다. "글" 메뉴와 분류·태그·시리즈 화면은 글 전체를 연도별 한 줄 목록으로 보여줍니다. 글 상세는 소제목(`##`)이 2개 이상이면 목차가 자동으로 붙습니다.
- 다크 모드: 운영체제 설정을 따르고, 헤더의 달·해 버튼으로 바꿀 수 있습니다. 바꾼 선택은 그 브라우저에 기억됩니다.
- 검색: 헤더 검색창 또는 `/` 키. 제목·분류·태그·본문에서 찾습니다.
- 글꼴: 본문은 [Pretendard](https://github.com/orioncactus/pretendard)(SIL OFL 1.1)를 jsDelivr CDN에서 필요한 글자만 받아 씁니다. 코드는 고정폭 시스템 글꼴입니다.
- 설정 위치(`hugo.toml`): 블로그 이름 `title`(이름 속 `.dev`는 자동으로 초록 강조), 메뉴 `[[menu.main]]`, 프로필 카드 `[params.profile]`(이름·소개·아바타 글자·GitHub 주소).
