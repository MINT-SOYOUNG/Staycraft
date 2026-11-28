# STAYCRAFT 랜딩페이지

부산·경남 숙소 브랜드 런칭 스튜디오 STAYCRAFT의 공식 웹사이트입니다.
Figma `Main Landing page`(Desktop 1440 · Mobile 390) 디자인을 정적 HTML/CSS/JS로 옮겨 GitHub Pages에 배포합니다.

- 라이브: https://mint-soyoung.github.io/Staycraft/
- 배포: `main` 브랜치 루트 → GitHub Pages (Jekyll 없이 그대로 서빙, `.nojekyll`)

## 구조

```
index.html              메인 랜딩 (히어로 · 고민 · 수수료 계산기 · 해결 방식 · 작업 범위 · 패키지 · 진행 과정 · 팀 · 현황 · FAQ · 상담 신청)
privacy.html            개인정보 처리방침
404.html                없는 주소 안내
assets/css/style.css    디자인 토큰과 레이아웃 (반응형 1440 / 390)
assets/js/main.js       헤더·계산기·브랜드 미리보기·패키지 선택·FAQ·상담 폼
assets/img/             확정 로고 SVG (심볼 · 가로형 · 반전형 · 파비콘)
```

## 브랜드 기준

| 토큰 | 값 |
|---|---|
| Background / Default | `#FBFAF7` |
| Background / Subtle | `#F7F4EE` |
| primary | `#2E4A3F` |
| surface | `#ECE8E1` |
| text-primary | `#1E1E1E` |
| accent | `#3D5068` |

서체: 제목 Noto Serif KR · 본문 Pretendard

## 패키지

| 패키지 | 가격 |
|---|---|
| 브랜드 스타터 | 80만 원 |
| 런칭 패키지 | 250만 원 |
| 풀 런칭 | 350만 원 |
| 월간 SNS 운영·관리 | 월 20만 원 |

모든 금액 부가세 별도.

## 수정할 때

- 문구·가격은 `index.html`에서 바로 고칠 수 있습니다.
- 색·간격은 `assets/css/style.css` 맨 위 `:root` 토큰만 바꾸면 전체에 반영됩니다.
- 사진은 `assets/img/`에 넣고, 현재 브랜드 그래픽 자리(`.art` 요소)를 `<img>`로 바꿔 주세요.
- 상담 신청은 정적 사이트라 서버가 없어, 작성한 내용을 `yangstaycraft@gmail.com`으로 보내는 메일 링크를 엽니다.

## 문의

yangstaycraft@gmail.com · 010-2593-1131
