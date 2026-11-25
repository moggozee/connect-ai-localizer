# Localize a Korean post or video into English, Japanese and Spanish

1. Start a run folder:
   `CL start <korean post.md> [video.srt] --to en,ja,es --name "<their name>" [--voice <their transcripts or connect-ai-writer voice.md>] [--for "en:linkedin,x;ja:note,x;es:linkedin,x"]`
   - Default platforms: en linkedin + x, ja note + x, es linkedin + x. Others: en substack, medium, reddit; ja zenn; es medium (`CL platforms`).
   - Speech level: `--ja desu-masu` (default) or `--ja da`; `--es tu` (default, ustedes for everyone), `--es usted`, `--es vosotros` (Spain only). Ask the user only if they care; otherwise keep the default.
   - The post and the .srt together make the best lock: the post is the story, the .srt has every number he said.
2. Read `BRIEF.md`, `lock.md` and `voice/<lang>.md`. Then write each `<lang>/<platform>.md` (replace `{{write}}`):
   - First line: a real scene or the most surprising true fact from the source. Never a stock opener.
   - Carry the voice habits from the sheet (how he gives reasons, how he invites the reader), not the Korean sentences.
   - Explain a Korean-only thing once in plain words when a foreign reader would not know it (for example Naver Blog, a Korean blog platform). Do not add facts about it.
   - Pictures: keep the source's picture lines, with their words written in the new language. A quote card keeps `ko:N`.
   - Thread (X): one point per post, `---` between posts. Japanese letters count 2 on X.
   - Article (note, Zenn, Substack, Medium, Reddit): `# Title`, `subtitle:` where the platform has one, `## ` headings, `tags:` last.
3. `CL check <run folder>`. Fix every FIX. LOOK lines are for judgment: read them, fix the real ones.
4. Any draft whose tells score is above 2: follow `tells.md`.
5. Second read: follow `cross-review.md`. Fix, check again.
6. `CL preview <run folder>` and show `index.html`. Paste-ready text is `<lang>/<platform>.paste.txt`. Nothing is posted.
