# connect-ai-localizer guide

Your agent types these. `CL` is `npx github:wonseokjung/connect-ai-localizer` (or the path `install-skill` wrote into the skill).

## start

    CL start my-post.md [my-video.srt] --to en,ja,es --name "Your Name"

- Sources: your Korean post (connect-ai-writer's `post.md` works as is), your video's Korean `.srt`/`.vtt`, or notes. Several files make one lock; give the post and the subtitles together.
- `--for` picks platforms. One list for every language (`--for x`), or per language (`--for "en:substack,reddit;ja:zenn,note;es:x"`). Defaults: en linkedin + x, ja note + x, es linkedin + x.
- `--voice` your own Korean transcripts or your connect-ai-writer `voice.md`. Without it, a try-out sheet is made from the source subtitles.
- `--ja desu-masu|da`, `--es tu|usted|vosotros`. Defaults: です/ます, tú with ustedes.
- `--out out` (default), `--title`, `--slug`, `--resume` (add to an existing run folder; drafts you wrote are kept).

The run folder has `lock.md`, `voice/`, `BRIEF.md` and one empty draft per platform.

## Draft format

Same as connect-ai-writer's `post.md`, plus three things:

    # Title                       (articles)
    subtitle: the grey line       (Substack, Medium)
    text ...
    "a line of the source, in this language" [ko:14]
    [image: quote "a line of the source" ko:14]
    [image: stat "140" "label"]   [image: title "headline" "small line"]   [image: steps "a" "b"]   [image: frame 01:02 "caption"]
    ---                           (next post in a thread)
    tags: a, b

`[ko:N]` is the line number in `lock.md`. It is taken out of the paste text.

## check

    CL check <run folder> [--only ja] [--no-preview]

Exit 1 when there is something to fix. What fails and what warns is in `rules.json`; copy it into the run folder to change a level ("fail", "warn", "off"). The same goes for `platforms.json`, `names.json` (added to ours) and `tells.<lang>.json`.

## humanize

    CL humanize draft.md --lang ja [--after rewrite.md] [--register da]

Marks the tells with a hint each, scores them per 1,000 letters (2 or less reads like a person), and with `--after` lists any number, quote or name the rewrite lost or added. Writes `draft.tells.html`.

## review

    CL review <run folder>

Writes `review/<lang>.prompt.md`. Give it to a second reader and save the answer as `review/<lang>.answer.md`, starting with `VERDICT: PASS` or `VERDICT: FIX`. `check` warns until it is there and fails on FIX.

## preview, voice, lock, platforms, demo

    CL preview <run folder>        index.html and <lang>/<platform>.paste.txt
    CL voice transcripts/*.srt --to en,ja,es --out voice
    CL lock my-post.md my-video.srt
    CL platforms [--lang ja]
    CL demo [--out folder]

## install

    npx github:wonseokjung/connect-ai-localizer install-skill [--agent claude,codex,antigravity,cursor | --dir <folder>]
    npx github:wonseokjung/connect-ai-localizer remove-skill

The kit is copied to `~/.connect-ai/connect-ai-localizer/<version>/` with connect-ai-writer installed next to it, and the skill points there.
