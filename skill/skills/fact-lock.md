# The fact lock

`lock.md` in the run folder numbers every Korean line and lists the numbers, names and up/down words the posts may use. `CL lock <files>` prints it without a run folder.

What `check` holds to it, in every language:
- Numbers: every number in the post, however it is written (Spanish 1.000 and 84,6; full-width ５００; 3万 / 3만; 30k; words like two / cinco / 三つ), must be in the source. Numbers turned into other units are new numbers: do not convert.
- Up/down: a number that goes up in the post but down in the source (or the other way) fails.
- Names: names in Latin letters must be in the source; a name in `names.json` (Threads / スレッズ, Naver / ネイバー, Korean / coreano ...) is fine when its Korean spelling is in the source. Add the user's own names to a `names.json` in the run folder: `{"names": [{"ko": ["말투표"], "en": ["voice sheet"], "ja": ["話し方シート"], "es": ["ficha de voz"]}]}`.
- Quotes: a quote of the source carries `[ko:N]`; its numbers must be in line N.
- Korean letters left in a post fail.
It checks numbers, names, quotes and direction words, not every meaning. The second read (`cross-review.md`) is for meaning, and you read it once yourself.
