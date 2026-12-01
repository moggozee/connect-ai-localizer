<!-- TODO 배너: docs/brand/banner.jpg, 제이 실제 얼굴로 (다른 에이전트들과 같은 방식). 생성 금지. -->

<p align="center">
  <b>CONNECT AI LAB</b> · 모두를 위한 AI 교육 · AI education for everyone<br>
  <a href="https://wonseokjung.github.io/connect-ai-localizer/?lang=ko"><b>라이브 페이지</b></a> · <a href="https://wonseokjung.github.io/connect-ai-localizer/textbook/"><b>교재 보면서 따라 하기</b></a> · <a href="https://www.youtube.com/@CONNECT-AI-LAB">YouTube: CONNECT AI LAB</a> · <a href="https://www.aicitybuilders.com/vibecoding">강의: 비주얼 바이브코딩</a> · <a href="README.md">English</a>
</p>

# connect-ai-localizer

**한국어로 글 쓰는 크리에이터를 위한 현지화 AI 자동화 에이전트예요. 내 한국어 글이나 내 영상의 한국어 자막을 주면 영어, 일본어, 스페인어로 그 나라 사람이 직접 쓴 것 같은 글을 써 줘요. 한 줄씩 번역하는 게 아니라 나라별 플랫폼에 맞게 새로 쓰는 거고, 숫자랑 이름은 한국어 원문 그대로 지켜요.**

[![한국어 원문 옆에 영어, 일본어, 스페인어 글 여섯 개. 전부 검사까지 끝난 실제 결과예요](docs/showcase/preview.jpg)](examples/demo/)

```bash
npx github:wonseokjung/connect-ai-localizer install-skill
```

설치는 이렇게 해요. 에이전트(Claude Code, Codex, Antigravity, Cursor) 채팅창에 위 한 줄을 붙여 넣고 설치해 달라고 하세요. 다 되면 새 채팅을 여시고 이렇게 말해 보세요. "이 글 영어, 일본어, 스페인어로 현지화해 줘." [connect-ai-writer](https://github.com/wonseokjung/connect-ai-writer)로 쓴 글은 그대로 넣으시면 돼요.

직접 깔아야 하는 건 [Node.js](https://nodejs.org) 20.19 이상이랑 코딩 에이전트뿐이에요. 유료 API 키(돈 내고 받는 서비스 열쇠)도 필요 없어요. 내 글 없이 먼저 보고 싶으시면 `npx github:wonseokjung/connect-ai-localizer demo` 해 보세요.

## 이런 걸 해 줘요

| | |
|---|---|
| **번역 말고 새로 쓰기** | 내 한국어 말투표로 언어마다 말투표를 하나씩 만들어요. 이유를 어떻게 말하는지, 듣는 사람을 어떻게 끌어들이는지, 문장 길이는 어느 정도인지를 일본어 です/ます(또는 だ/である), 스페인어 tú(또는 usted), 말하듯 쓰는 영어로 옮기는 거예요. |
| **언어별 AI 티 찾기** | 언어마다 기계가 쓴 티, 번역한 티를 따로 모아 놨어요. 일본어는 いかがでしたか, と言えるでしょう 같은 거, 스페인어는 Es importante destacar나 ¿ 없이 끝나는 물음표, 영어는 In today's fast-paced world나 줄임말이 하나도 없는 문장 같은 거요. 같은 ます로 세 번 연달아 끝나는지, です/ます랑 だ가 섞였는지, tú로 쓰다가 usted가 나오는지도 봐요. |
| **숫자 잠금** | 한국어 원문 한 줄 한 줄에 번호를 붙여요. 글에 나오는 숫자는 어떻게 쓰든(1.000, 84,6, ５００, 3万, 30k, five) 전부 원문에 있어야 돼요. 이름도 똑같아요. 쓰레드는 スレッズ로 써도 돼요. 그런데 원문에 없는 인스타그램이 나오면 걸려요. 숫자가 늘었다는 말이 줄었다로 바뀌진 않았는지도 보고, 인용은 원문 몇 번째 줄인지 `[ko:14]`로 달아야 돼요. |
| **나라별 플랫폼** | 영어는 X, 링크드인, Substack, Medium, Reddit. 일본어는 note, Zenn, X(일본어도 한 글자를 2로 세요). 스페인어는 X, 링크드인, Medium. 글자 수 같은 건 플랫폼 공식 페이지에서 확인한 건 확인했다고, 못 한 건 못 했다고 적어 놨어요. |
| **원어민한테 한 번 더 읽히기** | 글을 안 쓴 다른 AI나 원어민 친구한테 보여 줄 질문지를 언어마다 하나씩 만들어 줘요. 뜻이 바뀐 데, 어색한 데, AI 티, 말투, 플랫폼에 맞는지 보고, 한국어로 다시 옮겨 줘서 내가 한 말이랑 비교할 수 있거든요. |
| **임시저장까지만** | 한국어 원문 옆에 언어별 글이 다 나오는 화면이랑 바로 붙여 넣을 텍스트까지만 만들어요. 올리는 건 여러분들이 직접 누르시는 거예요. |

## 같은 한국어로 비교해 보면

<table>
<tr>
<td width="33%" valign="top"><img src="docs/showcase/tells_ja.jpg" width="100%" alt="일본어: 한 줄씩 기계 번역 52.8점, 현지화한 note 글 0점"><br><b>일본어</b><br><sub>한 줄씩 번역한 글은 1,000자당 52.8점, note 글은 0점이에요. 숫자는 하나도 안 바뀌었고요.</sub></td>
<td width="33%" valign="top"><img src="docs/showcase/tells_es.jpg" width="100%" alt="스페인어: 25.7점에서 0점"><br><b>스페인어</b><br><sub>한 줄씩 번역은 25.7점, 링크드인 글은 0점이에요.</sub></td>
<td width="33%" valign="top"><img src="docs/showcase/tells_en.jpg" width="100%" alt="영어: 25.1점에서 0점"><br><b>영어</b><br><sub>한 줄씩 번역은 25.1점, 링크드인 글은 0점이에요.</sub></td>
</tr>
</table>

왼쪽 글은 같은 한국어를 한 줄씩 기계로 번역하면 흔히 나오는 모양을 저희가 직접 써 본 거예요(`examples/tells/`). 오른쪽이 이 에이전트가 쓴 데모 글이고요.

## 데모, 실제로 돌린 거예요

원문은 connect-ai-writer에 같이 들어 있는 한국어 글이랑 자막이에요(`examples/source/`). 이렇게 시작하는 글이 나왔어요.

- 영어, 링크드인: "Every time I film a video, I'm not done yet."
- 일본어, note: "動画を1本撮っても、それで終わりではないんです。"
- 스페인어, 링크드인: "Cada vez que grabo un video, todavía me queda trabajo."

검사는 전부 통과했어요(고칠 것 0, 볼 것 0). 원어민 읽기는 Antigravity 명령어로 Gemini한테 맡겼는데요, 영어는 한 번에 통과했고 일본어는 9개, 스페인어는 6개를 짚어 줬어요. 예를 들면 문장 하나가 だ로 끝나 버린 거, 스페인어 인용이 딱딱하게 읽힌 거요. 고치고 다시 보여 줬더니 둘 다 통과했어요. 글 여섯 개, 숫자 잠금, 말투표, 원어민 답변, 결과 화면까지 [`examples/demo/`](examples/demo/)에 다 있어요.

## 결과는 어디에 있나요

`out/날짜_제목/` 폴더에 생겨요. `lock.md`(숫자 잠금), `voice/`(말투표), 언어별 폴더에 `플랫폼.md`(초안)랑 `플랫폼.paste.txt`(바로 붙여 넣을 글), `review/`(원어민 읽기), 그리고 `index.html`이요. 에이전트한테 "방금 만든 폴더에서 index.html 열어 줘" 하시면 돼요.

<!-- team:start -->
## CONNECT AI LAB의 AI 에이전트 팀 (14) · ELDO 브라우저

AI 에이전트를 오픈소스로 하나씩 만들고 있어요. 필요한 에이전트부터 데려가 쓰거나, [ELDO 브라우저](https://eldobrowser.com)와 [`wonseokjung/eldo`](https://github.com/wonseokjung/eldo)로 14종 전체를 한 번에 설치할 수 있어요 (`npx github:wonseokjung/eldo`).

<table>
<tr><td width="34%" valign="top"><b>ELDO 브라우저 · 통합 허브</b><br><a href="https://eldobrowser.com"><code>eldobrowser.com</code></a> · <a href="https://github.com/wonseokjung/eldo"><code>eldo</code></a></td><td valign="top">AI 에이전트가 일하는 무료 브라우저(macOS 공증 · Windows). 로그인은 한 번, 실행은 AI 에이전트가 맡고 결제와 인증은 대표님께 넘겨요.</td></tr>
<tr><td width="34%" valign="top"><b>AI 자율 회사 본사</b><br><a href="https://github.com/wonseokjung/connect-ai-autonomous-company"><code>connect-ai-autonomous-company</code></a></td><td valign="top">삶과 AI 에이전트, 오토메이션, ELDO 브라우저를 하나로 연결하는 로컬 AI 자율 회사 OS예요.</td></tr>
<tr><td width="34%" valign="top"><b>개발 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-developer"><code>connect-ai-developer</code></a></td><td valign="top">한 문장 주면 가입, DB, 테스트 결제까지 붙은 서비스를 만들고 GitHub와 배포까지 연결해요.</td></tr>
<tr><td width="34%" valign="top"><b>세무회계 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-accountant"><code>connect-ai-accountant</code></a></td><td valign="top">홈택스, 카드, 통장, 메일 영수증을 모아 월 비용표와 세무사님께 드릴 폴더를 만들어요.</td></tr>
<tr><td width="34%" valign="top"><b>마케팅 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-marketer"><code>connect-ai-marketer</code></a></td><td valign="top">내 브라우저에서 24시간 댓글, 리스닝, 유튜브 업로드 마무리를 맡는 마케팅 AI 에이전트예요.</td></tr>
<tr><td width="34%" valign="top"><b>글쓰기 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-writer"><code>connect-ai-writer</code></a></td><td valign="top">영상이나 주제 하나로 리서치하고 플랫폼마다 내 말투로 글과 그림 초안을 써 줘요.</td></tr>
<tr><td width="34%" valign="top"><b>사업 분석 AI 에이전트</b><br><a href="https://github.com/wonseokjung/reversebusiness"><code>reversebusiness</code></a></td><td valign="top">사업 웹사이트 주소 하나 주면 수익 구조를 6칸으로 해부하고 내 버전을 기획해요.</td></tr>
<tr><td width="34%" valign="top"><b>이미지 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-image"><code>connect-ai-image</code></a></td><td valign="top">로컬 ComfyUI + FLUX 무료 우선, 브라우저 Gemini/ChatGPT로 플랫폼별 이미지 시리즈를 그려요.</td></tr>
<tr><td width="34%" valign="top"><b>발표 자료 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-slides-web"><code>connect-ai-slides-web</code></a></td><td valign="top">몇 줄 메모나 기존 PPT를 3D 모션 웹 슬라이드와 실제 파워포인트(.pptx) 파일로 만들어요.</td></tr>
<tr><td width="34%" valign="top"><b>Web 3D AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-three"><code>connect-ai-three</code></a></td><td valign="top">말 한마디로 Three.js 인터랙티브 3D 웹페이지와 프레임 정확한 영상까지 같이 만들어요.</td></tr>
<tr><td width="34%" valign="top"><b>모션그래픽 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-motion"><code>connect-ai-motion</code></a></td><td valign="top">글 몇 줄 주면 촬영 없이 83종 씬으로 16:9와 9:16 모션그래픽 영상을 만들어 줘요.</td></tr>
<tr><td width="34%" valign="top"><b>영상 편집 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-video-motion"><code>connect-ai-video-motion</code></a></td><td valign="top">내 영상을 주면 얼굴과 손을 피해서 빈자리에 80종 모션그래픽을 알아서 넣어 줘요.</td></tr>
<tr><td width="34%" valign="top"><b>XR AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-xr"><code>connect-ai-xr</code></a></td><td valign="top">한 문장 주면 메타 퀘스트에서 패스스루 AR과 VR로 열리는 WebXR 앱을 만들어 줘요.</td></tr>
<tr><td width="34%" valign="top"><b>상품 사진 AI 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-product-photo"><code>connect-ai-product-photo</code></a></td><td valign="top">폰 상품 사진 폴더를 넣으면 원본 라벨은 선명하게 살린 플랫폼별 상품컷이 나와요.</td></tr>
<tr><td width="34%" valign="top"><b>번역 AI 에이전트</b> · <b>지금 보는 에이전트</b><br><a href="https://github.com/wonseokjung/connect-ai-localizer"><code>connect-ai-localizer</code></a></td><td valign="top">한국어 글과 영상 자막을 내 말투 그대로 영어, 일본어, 스페인어 네이티브 글로 다시 써요.</td></tr>
</table>
<!-- team:end -->

---

명령이랑 옵션은 [docs/guide.ko.md](docs/guide.ko.md)에 다 정리해 뒀어요. 자막 읽기, 플랫폼 글자 수, 숫자랑 늘고 줄어든 방향 검사, AI 티 찾는 엔진은 connect-ai-writer 걸 그대로 불러서 써요. 그래서 글쓰기 AI 에이전트가 좋아지면 이 에이전트도 같이 좋아지거든요.

라이선스는 MIT + Commons Clause예요. 코드는 다 공개돼 있지만 판매는 안 되는 라이선스거든요. 내 사업, 내 채널에 마음껏 쓰고 고치고 나눠도 돼요. 이걸로 쓴 글도 다 여러분들 거예요. 안 되는 건 하나예요. 이 도구 자체를 돈 받고 팔거나, 값어치가 전부 또는 거의 이 도구에서 나오는 유료 서비스를 만들어서 파는 거요. 자세한 건 LICENSE랑 [NOTICE.md](NOTICE.md)를 보세요.

이런 도구를 내 AI 에이전트로 직접 만드는 법은 [비주얼 바이브코딩](https://www.aicitybuilders.com/vibecoding)에서 알려 드려요.

<table><tr>
<td width="140" valign="top"><img src="docs/brand/jay.jpg" width="128" alt="AI 멘토 제이"></td>
<td valign="top"><b>만든 사람: AI 멘토 제이</b> · CONNECT AI LAB<br>
앞으로도 AI 에이전트를 하나씩 오픈소스로 풀 거예요. 만드는 법은 유튜브랑 강의에서 다 보여 드려요.<br>
<a href="https://www.youtube.com/@CONNECT-AI-LAB">유튜브</a> · <a href="https://www.aicitybuilders.com/vibecoding">비주얼 바이브코딩</a> · <a href="https://github.com/wonseokjung">다른 오픈소스</a></td>
</tr></table>
