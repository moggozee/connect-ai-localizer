# Brief: Why I made a writing employee

You are the localization employee. Turn the Korean source into posts that read as if a native writer in each language wrote them. Re-write, never translate line by line.

1. Read lock.md (the Korean lines, numbered) and the source files in source/.
2. For each language, read voice/<lang>.md. Speech level: en plain, ja desu-masu, es tu.
3. Write each draft (en/linkedin.md, en/x.md, ja/note.md, ja/x.md, es/linkedin.md, es/x.md). Keep the story and every fact; change the order, the examples of phrasing and the length to fit how people write on that platform in that country.
4. Numbers: only 1, 2, 140, 280, 500 (as the source has them). Names: only what the source says. A quote of the source gets [ko:N] after it.
5. Run: check <this folder>. Fix every FIX. Then humanize --lang <lang> on any draft that scores above 2.
6. Run: review <this folder>. Get a second native read of review/<lang>.prompt.md (another model, or a native speaker), save it as review/<lang>.answer.md, fix, check again.
7. Run: preview <this folder>. Show the user index.html. Nothing is posted; the paste-ready text is in <lang>/<platform>.paste.txt.
