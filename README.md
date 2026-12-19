### English

Source of the personal page of **Jae Young Suh (서재영)**, served by GitHub Pages at <https://tjwodud04.github.io/intro/>.

#### Structure

```
.
├── index.html          # Home: About, News, Selected Publications, Experience, Selected Projects
├── publications.html   # Every publication, newest first
├── 404.html            # Shown by GitHub Pages for any missing path (absolute /intro/ URLs)
├── style.css           # Layout, light/dark theme, typography
├── head.js             # Runs before paint: frame guard, language and theme
├── script.js           # Language and theme toggles, section highlight, email link, copy and drag guard
├── fonts/              # Self-hosted font subsets and their OFL licences
├── img/                # Avatar, company logos, favicons, link-preview card
├── cv/                 # Resume PDFs (cv/source/ is local only)
├── tools/              # Asset build script and original images (not published)
└── _config.yml         # Keeps tools/ and this README off the published site
```

#### Features

* English / Korean via `?lang=en|ko`; the language is set before the page is drawn.
* Light and dark themes that follow the system, with a toggle that remembers the choice.
* Link-preview card (Open Graph) and structured data (schema.org `Person`).
* No third-party requests: fonts and images are served from this site.
* Print style: light palette and no header or buttons, whatever theme is on screen.

#### Security

GitHub Pages cannot send HTTP security headers, so the page carries them itself:

* A Content-Security-Policy `<meta>` tag: scripts, styles, fonts and images load from this origin only; forms, plugins and `<base>` changes are blocked; Trusted Types guard DOM sinks.
* `head.js` hides the page inside another site's frame (clickjacking).
* The email address is assembled on click, so it is not in the HTML. The click also copies it and shows a short message.
* Copy and drag guard: text cannot be selected, dragged or copied, and the context menu is off except on links.
  It deters casual copying only (the source of a public page is always readable) and leaves keyboard focus and screen readers alone.
* `format-detection` stops phones from turning dates, DOIs and page ranges into phone or map links.
* No inline styles or scripts, so the policy needs no `unsafe-inline`.

#### Updating

* Edit the text in `index.html` / `publications.html`, then rebuild fonts and images so new characters are included:
  `E:/projects/.venv/Scripts/python.exe -I tools/build_assets.py --fonts-src <dir with PretendardVariable.ttf and NanumMyeongjo-Regular.ttf>`
* Bump the `?v=` value on `style.css`, `head.js` and `script.js` when they change.
* Fonts: Pretendard and Nanum Myeongjo (SIL OFL 1.1), subset and renamed to *Intro Sans* / *Intro Serif KO* as the licence requires.

---

### 한국어

**서재영(Jae Young Suh)** 개인 소개 페이지의 소스입니다. GitHub Pages로 <https://tjwodud04.github.io/intro/> 에 배포합니다.

#### 구성

* `index.html`: 소개, 소식, 주요 논문 3편, 경력, 주요 프로젝트
* `publications.html`: 전체 논문(최신순)
* `404.html`: 없는 주소로 들어왔을 때 보이는 안내 페이지
* `head.js`: 화면을 그리기 전에 프레임 차단, 언어, 테마를 적용
* `script.js`: 언어·테마 전환, 현재 섹션 표시, 이메일 링크, 복사·드래그 방지
* `fonts/`, `img/`: 사이트에서 직접 제공하는 글꼴과 이미지
* `tools/`: 자산 생성 스크립트와 원본 이미지(배포하지 않음)

#### 보안

GitHub Pages는 보안 헤더를 보낼 수 없어 페이지 안에서 처리합니다.

* CSP `<meta>`: 스크립트·스타일·글꼴·이미지를 이 사이트에서만 불러옴
* `head.js`: 다른 사이트의 iframe 안에서는 페이지를 숨김(클릭재킹 방지)
* 이메일 주소는 클릭할 때만 만들어 HTML에 남기지 않음. 클릭하면 주소를 복사하고 안내 문구를 띄움
* 텍스트 선택·드래그·복사를 막고, 링크를 뺀 곳의 우클릭 메뉴를 막음. 가벼운 복사를 막는 장치일 뿐이며(공개 페이지의 소스는 언제든 볼 수 있음) 키보드 이동과 스크린 리더에는 영향 없음
* `format-detection`: 휴대폰이 날짜·DOI·쪽수를 전화번호나 지도 링크로 바꾸지 않게 함

#### 수정 방법

* 본문을 고친 뒤 `tools/build_assets.py`를 다시 실행해 새 글자를 글꼴에 포함합니다.
* `style.css`, `head.js`, `script.js`를 바꾸면 `?v=` 값을 올립니다.
