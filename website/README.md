# zahra-privacy.netlify.app

The files of the app's website: the privacy page and `moon.json`.

`moon.json` says on which day a Hijri month began in India (IN), Pakistan (PK)
and Bangladesh (BD), as announced after the moon sighting. The app reads it.
`"1448-08": "2027-01-10"` means 1 Sha'ban 1448 was 10 January 2027.

- Add a line only for a date that was announced. Never guess: with no line, the
  app works the date out by itself.
- The app ignores a date more than two days from its own calculation.
- Run `npx jest moon` after a change, then deploy this folder.
