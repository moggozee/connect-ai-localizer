# Remove machine-written and machine-translated tells

1. `CL humanize <draft.md> --lang en|ja|es` marks, with a hint each:
   - English: stock openers and closers, ornate and hype words, "not X, it's Y" staging, drum-roll lines, essay connectors, hedges, vague crowds, chat leftovers, phrasing carried over from Korean, no contractions anywhere.
   - Japanese: いかがでしたか-type closers, この記事では〜を解説します, と言えるでしょう, 革新的 / 画期的, することができます, stiff joints (において, を通じて), 単なる〜ではなく, connectors at every start, the same ending three times in a row, です/ます mixed with だ/である.
   - Spanish: En el mundo actual, Es importante destacar / Cabe destacar, juega un papel fundamental, hype words, calques (aplicar para, hace sentido, en base a), English-style passive, questions without ¿, English Title Case headings, usted inside a tú post, vosotros where it should be ustedes.
   Text inside quotes is shown as QUOTE and not counted. Do not rewrite inside a real quote.
2. Rewrite only the marked parts, in the voice sheet's speech level. Keep every number, name and quote.
3. `CL humanize <draft.md> --lang <lang> --after <rewrite.md>` proves the rewrite kept every number, quote and name and added none.
4. Score per 1,000 letters: 2 or less reads like a person. The lists are `tells/<lang>.json` (ours); copy one into the run folder as `tells.<lang>.json` to change it.
