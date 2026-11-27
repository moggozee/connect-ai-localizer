<!-- TODO banner: docs/brand/banner.jpg with Jay's real face (same system as the other employees). Not generated. -->

<p align="center">
  <b>CONNECT AI LAB</b> · AI education for everyone · 모두를 위한 AI 교육<br>
  <a href="https://wonseokjung.github.io/connect-ai-localizer/textbook/?lang=en"><b>Follow the textbook</b></a> · <a href="https://www.youtube.com/@CONNECT-AI-LAB">YouTube: CONNECT AI LAB</a> · <a href="https://www.aicitybuilders.com/vibecoding">Course: Visual Vibe Coding</a> · <a href="README.ko.md">한국어</a>
</p>

# connect-ai-localizer

**An AI localization employee for creators who write in Korean. Give it your Korean post or your video's Korean subtitles, and it writes posts in English, Japanese and Spanish that read like a native writer wrote them. Re-written for each country's platforms, not translated line by line, and every number and name held to your Korean.**

[![One Korean source next to six drafts in English, Japanese and Spanish, each checked](docs/showcase/preview.jpg)](examples/demo/)

```bash
npx github:wonseokjung/connect-ai-localizer install-skill
```

To install, paste that line into your agent's chat (Claude Code, Codex, Antigravity, Cursor) and ask it to install. Then open a new chat and say "localize this post into English, Japanese and Spanish". It works with the posts [connect-ai-writer](https://github.com/wonseokjung/connect-ai-writer) makes, as they are.

All you install yourself is [Node.js](https://nodejs.org) 20.19 or newer and a coding agent. No paid API key. Try it first without anything of your own: `npx github:wonseokjung/connect-ai-localizer demo`.

## What it does

| | |
|---|---|
| **Re-written, not translated** | One voice sheet per language, made from your own Korean voice: how you give reasons, how you invite the reader, how long your sentences are, carried into Japanese です/ます (or だ/である), Spanish tú (or usted) and plain spoken English. |
| **Tells, in each language** | Its own lists for what reads machine-written or machine-translated: いかがでしたか and と言えるでしょう in Japanese, "Es importante destacar" and a question without ¿ in Spanish, "In today's fast-paced world" and no contractions in English. Plus rhythm: the same ます ending three times in a row, です/ます mixed with だ, usted inside a tú post. |
| **Fact lock** | Every Korean line gets a number. Every number in every post, however it is written (1.000, 84,6, ５００, 3万, 30k, five), must be in your Korean. Names too (Threads may become スレッズ, never Instagram if you did not say it), up/down words next to a number, and quotes, which carry the line they come from as `[ko:14]`. |
| **Platforms by country** | English: X, LinkedIn, Substack, Medium, Reddit. Japanese: note, Zenn, X (Japanese letters count 2). Spanish: X, LinkedIn, Medium. Limits come from the platforms' own pages where we could read them, and say so where we could not. |
| **A second native read** | One prompt per language for a reader that did not write the drafts: meaning, native feel, tells, speech level, platform fit, and a back-translation into Korean so you can compare with what you said. |
| **Drafts only** | A page with your Korean next to every language, and paste-ready text. Posting is your click. |

## Before and after, same Korean lines

<table>
<tr>
<td width="33%" valign="top"><img src="docs/showcase/tells_ja.jpg" width="100%" alt="Japanese: a word-for-word machine translation scores 52.8, the localized note post 0"><br><b>Japanese</b><br><sub>Word for word: 52.8 per 1,000 letters. The note post: 0. Every number kept.</sub></td>
<td width="33%" valign="top"><img src="docs/showcase/tells_es.jpg" width="100%" alt="Spanish: 25.7 before, 0 after"><br><b>Spanish</b><br><sub>Word for word: 25.7. The LinkedIn post: 0.</sub></td>
<td width="33%" valign="top"><img src="docs/showcase/tells_en.jpg" width="100%" alt="English: 25.1 before, 0 after"><br><b>English</b><br><sub>Word for word: 25.1. The LinkedIn post: 0.</sub></td>
</tr>
</table>

The "before" texts are typical word-for-word machine translations we wrote from the same Korean lines (`examples/tells/`). The "after" texts are the demo drafts.

## The demo, a real run

The source is the Korean post and subtitles that ship with connect-ai-writer (`examples/source/`). The first lines it wrote:

- English, LinkedIn: "Every time I film a video, I'm not done yet."
- Japanese, note: "動画を1本撮っても、それで終わりではないんです。"
- Spanish, LinkedIn: "Cada vez que grabo un video, todavía me queda trabajo."

Every check passed (0 to fix, 0 to look at). The second read was Gemini through the Antigravity command line: English passed the first time; Japanese came back with 9 findings and Spanish with 6 (for example a sentence that dropped to だ form, and a quote that read stiff in Spanish). After fixing them, both passed. All six drafts, the fact lock, the voice sheets, the review answers and the page are in [`examples/demo/`](examples/demo/).

## Where the result is

In `out/<date>_<title>/`: `lock.md`, `voice/`, one folder per language with `<platform>.md` (the draft) and `<platform>.paste.txt` (ready to paste), `review/`, and `index.html`. Ask your agent "open index.html in the run folder".

<!-- team:start -->
## CONNECT AI LAB's AI employees

I'm building AI employees one by one, in the open. Grab the one you need first.

<table>
<tr><td width="34%" valign="top"><b>AI writer</b><br><a href="https://github.com/wonseokjung/connect-ai-writer"><code>connect-ai-writer</code></a></td><td valign="top">Give it one video, and it writes a post for every platform in your voice, in Korean, with pictures.</td></tr>
<tr><td width="34%" valign="top"><b>AI localizer</b> · <b>this one</b><br><a href="https://github.com/wonseokjung/connect-ai-localizer"><code>connect-ai-localizer</code></a></td><td valign="top">Give it your Korean post, and it writes it again in English, Japanese and Spanish, the way a native writer would.</td></tr>
<tr><td width="34%" valign="top"><b>AI motion designer</b><br><a href="https://github.com/wonseokjung/connect-ai-motion"><code>connect-ai-motion</code></a></td><td valign="top">Give it a few lines of text, and it makes a motion graphics video. No footage needed.</td></tr>
<tr><td width="34%" valign="top"><b>AI video editor</b><br><a href="https://github.com/wonseokjung/connect-ai-video-motion"><code>connect-ai-video-motion</code></a></td><td valign="top">Give it your video, and it puts motion graphics in the empty space around you.</td></tr>
<tr><td width="34%" valign="top"><b>AI marketing team</b><br><a href="https://github.com/wonseokjung/connect-ai-marketer"><code>connect-ai-marketer</code></a></td><td valign="top">Replies, social listening and uploads, 24/7 in your own browser.</td></tr>
<tr><td width="34%" valign="top"><b>AI product photographer</b><br><a href="https://github.com/wonseokjung/connect-ai-product-photo"><code>connect-ai-product-photo</code></a></td><td valign="top">Give it phone photos of your products, and it makes a ready folder for every platform.</td></tr>
</table>
<!-- team:end -->

---

Every command is in [docs/guide.md](docs/guide.md). It calls connect-ai-writer for the parts they share (reading subtitles and posts, platform limits, the number and up/down check, the humanize engine), so a fix there is a fix here.

Source available under MIT with the Commons Clause (free to use, not for resale). Use it, change it, share it, and use it for your own business and channels; what you write with it is yours. Do not Sell it: that is, do not charge others for a product or service whose value comes entirely or substantially from this tool. See LICENSE and [NOTICE.md](NOTICE.md).

If you want to build tools like this with your own AI agent, I show you how in [Visual Vibe Coding](https://www.aicitybuilders.com/vibecoding).

<table><tr>
<td width="140" valign="top"><img src="docs/brand/jay.jpg" width="128" alt="AI Mentor Jay"></td>
<td valign="top"><b>Made by AI Mentor Jay</b> · CONNECT AI LAB<br>
I build AI employees like this one in the open, one by one, and show how on YouTube and in my course.<br>
<a href="https://www.youtube.com/@CONNECT-AI-LAB">YouTube</a> · <a href="https://www.aicitybuilders.com/vibecoding">Visual Vibe Coding</a> · <a href="https://github.com/wonseokjung">More open source</a></td>
</tr></table>
