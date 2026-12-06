# EarDegree — hear the harmony, degree by degree

A teaching tool for ear training on real tunes: jazz standards, international pop songs and Italian songs. The interface is in Italian and English.

## Three areas

- **Train** (Allena): a guided course in levels, with lessons made of examples and a quiz on the degree of arrival. There is also a free choice where the **Progress** map shows how well you recognise each cadence, and lets you pick the cadences to practise.
- **Analyse** (Analizza): every tune bar by bar, with a colour-coded analysis (II, V that resolves, V that does not resolve, backdoor, modal interchange), secondary keys and the circle of fifths. Tools include Follow, Guess the next chord, Deviation (how unexpected each chord is), inner voices and transcription. For about 140 tunes with an expert tree there is a structure view. "My progressions" lets users write their own changes and send them for review.
- **Compose** (Componi): invent a progression chord after chord. A tape of possible chords, ordered from the most probable, comes from the statistics of the whole repertoire. You can also place tonal milestones and their cadences, and use "Surprise me" for a random choice among the very rare chords.

The home page shows today's 5-minute quiz (spaced review of mistakes), your progress in the three areas, recent activity and a suggested tune. A help mode (the **?** at the top right) shows short hints on every page. A tester mode (`?tester=1`) sends anonymous usage counts.

## Files

The site is static, with no build step:
- `index.html` (with the CSS) and `app.js` (all the logic);
- data: `tunes.json` (tunes), `cadenze.json` (cadence catalogue), `songs.json` (all tunes bar by bar), `trees.json` (expert trees), `spm.json` (statistical model for Deviation and Compose);
- `config.js`: private settings, holding the address of the feedback Apps Script. Do not publish it with a real address.

Progress is kept in the browser (localStorage, keys starting with `jc-`). It can be saved to and loaded from a file in Settings.

## How to read the analysis

Each chord symbol shows two levels:
1. its degree in the tune's home key (e.g. `#IVm7b5`);
2. its function in the target key of the cadence (e.g. `II`, `V`, `I`).

The analysis is generated automatically by rules: II–V, secondary dominants, tritone substitutions, backdoor, diminished chords as rootless dominants, blues, deceptive cadences, vamps and modal interchange. It is checked against the Jazz Harmony Treebank trees, which confirm about 90% of the relations. Read it with a critical eye: it is a starting point for discussion, not a final analysis.

## Sources and credits

- **Chord changes**: the JazzStandards repository (JSON format), with data from the [iReal Pro](https://www.irealpro.com/main-playlists) playlists; pop songs from Hooktheory TheoryTab; Italian songs transcribed and checked by ear.
- **Rule checking**: D. Harasim, C. Finkensiep, P. Ericson, T. J. O'Donnell, M. Rohrmeier (2020), *The Jazz Harmony Treebank*, Proceedings of ISMIR 2020, pp. 207–215. Licence CC BY-NC-SA 4.0.
- **Hierarchical analysis**: M. Rohrmeier (2020), *The syntax of jazz harmony*, Music Theory and Analysis 7(1). Perceptual study: G. Cecchetti, S. A. Herff, C. Finkensiep, D. Harasim, M. A. Rohrmeier (2023), *Hearing functional harmony in jazz*, Musicae Scientiae 27(3), doi:10.1177/10298649221122245.
- **Deviation** (surprisal): D. Huron (2006), *Sweet Anticipation*, MIT Press.
- **Piano sound**: *Salamander Grand Piano* by Alexander Holm (CC-BY 3.0), samples distributed with Tone.js.
- **Tune popularity** (1–5 score): levels 5 and 4 come from the number of recordings in the Tom Lord discography (table published by umsl.edu), plus a curated list. Levels 3–1 are estimated from the composer.

For educational, non-commercial use.
