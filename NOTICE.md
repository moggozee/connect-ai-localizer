# NOTICE

connect-ai-localizer is source available by CONNECT AI LAB under MIT with the Commons Clause: free to use, change and share, not for resale (see LICENSE). No third-party code is copied into it.

| Part | Source | Licence | How |
|---|---|---|---|
| `connect-ai-writer` | wonseokjung/connect-ai-writer (CONNECT AI LAB), commit 5a1b023 | MIT + Commons Clause | Installed dependency, called, never copied: subtitle and post reading (`source.mjs`, `postfile.mjs`), the platform check and the number / up-down check (`check.mjs`), the Korean voice sheet (`voice.mjs`), the humanize engine (`humanize.mjs`). See `lib/writer.mjs`. Its own dependencies (sharp, marked, Readability, linkedom) come with it under their licences |
| Tell lists `tells/en.json`, `tells/ja.json`, `tells/es.json` | CONNECT AI LAB | ours (this licence) | Written from scratch for this kit. No list was copied, and no CC BY / CC BY-SA list (such as Wikipedia's page on AI writing) was used as a source |
| Voice tables (`lib/voice.mjs`), names (`names.json`), platform notes (`platforms.json`) | CONNECT AI LAB | ours (this licence) | Ours. Platform limits name the page they were read on, or say they were not verified |
| X weighted length | X developer docs (docs.x.com, counting characters) | reference | Counted by connect-ai-writer's `xLength` (twitter-text v3 weights, Apache-2.0, re-implemented there) |
| Skill installer | connect-ai-writer, connect-ai-motion (CONNECT AI LAB) | MIT | Ours, same shape, written again smaller in `lib/install.mjs` |
| `examples/source/` | connect-ai-writer's example post and subtitles (CONNECT AI LAB) | ours | The demo source |
| `examples/demo/`, `examples/tells/` | CONNECT AI LAB | ours (this licence) | A real run of this kit. The second-read answers in `examples/demo/review/` came from Gemini (Antigravity command line) and are kept as the record of the run |
| `docs/showcase/*` | Screenshots of this kit's own pages | ours (this licence) | Showcase |
| `docs/brand/jay.jpg` | AI Mentor Jay | All rights reserved | Brand image; do not reuse |

The second read uses whatever reader the user chooses (another model's command line, a fresh agent, a person). Nothing is sent anywhere by the kit itself.

## Licence

MIT with the Commons Clause (see LICENSE). That makes it source available, not "open source" in the OSI sense: you may use, change and share it, and use it for your own business and channels. You may not Sell it, which the Commons Clause defines as giving others, for a fee, a product or service whose value comes entirely or substantially from this software. What you write with it is yours.
