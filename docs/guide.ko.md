# connect-ai-localizer 사용 설명서

명령은 에이전트가 대신 쳐요. `CL`은 `npx github:wonseokjung/connect-ai-localizer`예요(설치하고 나면 스킬 안에 적힌 경로).

## start: 시작하기

    CL start 내글.md [내영상.srt] --to en,ja,es --name "내 이름"

- 원문: 내 한국어 글(connect-ai-writer로 쓴 `post.md` 그대로 돼요), 영상 한국어 자막 `.srt`/`.vtt`, 메모. 여러 개를 같이 주면 숫자 잠금이 하나로 묶여요. 글이랑 자막을 같이 주시는 게 제일 좋아요.
- `--for`는 플랫폼 고르기예요. 모든 언어에 같이(`--for x`) 고르거나 언어마다(`--for "en:substack,reddit;ja:zenn,note;es:x"`) 고를 수 있어요. 기본은 영어 링크드인 + X, 일본어 note + X, 스페인어 링크드인 + X예요.
- `--voice`에는 내 한국어 받아쓰기나 connect-ai-writer로 만든 `voice.md`를 넣어요. 안 넣으면 원문 자막으로 맛보기 말투표를 만들어요.
- `--ja desu-masu|da`, `--es tu|usted|vosotros`. 기본은 です/ます, 스페인어는 tú에 여러 사람은 ustedes예요.
- `--out out`(기본), `--title`, `--slug`, `--resume`(이미 있는 폴더에 이어서. 써 둔 글은 안 지워요).

폴더 안에 `lock.md`(숫자 잠금), `voice/`(말투표), `BRIEF.md`(에이전트가 읽는 작업 안내), 플랫폼마다 빈 초안이 생겨요.

## 초안 쓰는 법

connect-ai-writer `post.md`랑 똑같고, 세 개만 더 있어요.

    # 제목                       (긴 글)
    subtitle: 제목 밑 회색 줄     (Substack, Medium)
    본문 ...
    "원문 한 줄을 그 나라 말로" [ko:14]
    [image: quote "원문 한 줄" ko:14]
    ---                          (스레드 다음 글)
    tags: a, b

`[ko:N]`은 `lock.md`의 줄 번호예요. 붙여 넣는 글에서는 빠져요.

## check: 검사

    CL check <폴더> [--only ja] [--no-preview]

고칠 게 있으면 통과 못 하고 종료 코드 1로 끝나요. 뭘 막고 뭘 경고만 할지는 `rules.json`에 있어요. 폴더에 복사해서 바꾸시면 돼요("fail", "warn", "off"). `platforms.json`, `names.json`(기본 목록에 더해져요), `tells.<언어>.json`도 똑같아요.

## humanize: AI 티 찾기

    CL humanize 초안.md --lang ja [--after 고친글.md] [--register da]

AI 티 나는 데를 표시하고, 1,000자당 점수를 매겨요(2 이하면 사람이 쓴 글처럼 읽혀요). `--after`를 주면 고치면서 숫자, 인용, 이름이 빠지거나 새로 생긴 게 없는지 봐 줘요.

## review: 원어민 한 번 더 읽기

    CL review <폴더>

`review/<언어>.prompt.md`가 생겨요. 다른 AI나 원어민한테 보여 주고 답을 `review/<언어>.answer.md`로 저장하세요. 첫 줄은 `VERDICT: PASS`나 `VERDICT: FIX`예요. 답이 없으면 `check`할 때 알려 주고, `FIX`가 나오면 통과를 막아요.

## 나머지

    CL preview <폴더>         index.html이랑 <언어>/<플랫폼>.paste.txt
    CL voice 받아쓰기/*.srt --to en,ja,es --out voice
    CL lock 내글.md 내영상.srt
    CL platforms [--lang ja]
    CL demo [--out 폴더]

## 설치

    npx github:wonseokjung/connect-ai-localizer install-skill [--agent claude,codex,antigravity,cursor | --dir <폴더>]
    npx github:wonseokjung/connect-ai-localizer remove-skill
