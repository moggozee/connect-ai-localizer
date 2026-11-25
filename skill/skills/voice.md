# Voice sheets per language

`CL voice <their Korean transcripts (.srt / .txt), or connect-ai-writer's voice.md> --to en,ja,es --name "<name>" --out voice`

- It reads the Korean voice the way connect-ai-writer counts it (how they end sentences, how they start them, strong words, their own lines) and writes `voice/en.md`, `ja.md`, `es.md`: the speech level, a table of each Korean habit and how it goes in that language, how lines start, who talks to whom, sentence length, and the tells that language never wants.
- Give a few lives or lectures for a real sheet. With fewer than 30 lines it is a try-out sheet and says so.
- `start` makes these sheets by itself (from `--voice`, or a try-out sheet from the source .srt).
- The sheets describe a voice; they are not text to copy. Write every post fresh in the target language.
