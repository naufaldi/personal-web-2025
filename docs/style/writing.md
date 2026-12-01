# Writing

How words are written in code, docs, product copy and commits. The same file ships in every project, so change it in all of them or not at all.

## Language

English for everything: code, comments, docs, site and UI copy, error messages, commit messages, PRs and issues. One language means one set of strings to check, one voice across products, and nothing for an agent to translate.

Existing Indonesian blog posts on naufaldi.com stay as they were written and keep `lang="id"` on their pages. New writing, including new posts, is in English.

## Voice

- Plain words, short sentences, active voice. Write the way you'd explain it to a colleague.
- Lead with the result, then the detail that changes what the reader does next.
- Numbers instead of adjectives: "loads in 1.2s", not "fast". No invented metrics, quotes or customers.
- No hype or filler: no "seamless", "powerful", "leverage", "unlock", "delve", "robust". No emoji in code, docs or UI.
- Sentence case for headings, buttons, labels and nav. Never all caps.

## Product copy

- A hero headline is one plain sentence of 2 to 8 words without a period. The lead under it is one sentence of at most 25 words.
- A button names the action and its object: "Save exam", "Delete project". Never "OK", "Submit" or "Click here".
- An error says what to do next: "Enter an email address like name@example.com", not "Invalid input".
- An empty state says what will appear and how to add the first one.
- Confirmations of destructive actions name the thing and the consequence: "Delete the exam and its 40 answers?"
- Placeholders are example values, never instructions.

## Docs

- Each page answers one question and leads with a working example that uses real values.
- Rules come with exact numbers and a reason: "Inputs are 16px, so iOS doesn't zoom", not "keep inputs readable".
- Write what is, not how it was reached; history goes in `DESIGN.md` or the PR.
- Link to the file or section that owns a rule instead of repeating it.
- Keep each file short enough to read in full. Split by topic before it grows past about 200 lines.

## Commits and PRs

The format is in `git.md`. The body explains why the change was made and what a reader will notice, not a list of files.
