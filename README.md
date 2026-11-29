# Jazz Changes — cadences in the jazz standards, for ear training

A teaching tool for listening to and analysing the harmony of jazz standards.

- **Explore**: more than 23,000 cadences and 2,700 modal-interchange chords from 1,382 standards, filterable by target key, shape (II–V–I, subV, viio7…), outcome (resolved, evaded, deceptive, vamp…), tensions on the V, style and how well known the tune is.
- **Example anthology**: pick a formula (e.g. `#IVm7b5 → VII7`) and get 2–3 bar passages from well-known tunes, chosen to show different outcomes.
- **Ear-training quiz**: you hear the tonic, then a cadence; you name the degree it goes to.
- Every chord and cadence can be played, and everything can be transposed to C major / A minor for movable-do work.

The site is static: `index.html` loads `tunes.json` (tunes) and `cadenze.json` (catalogue). To update it, just replace these files.

## How to read the analysis

Each chord symbol shows two levels:
1. its degree in the tune's home key (e.g. `#IVm7b5`);
2. in red, its function in the target key of the cadence (e.g. `II`, `V`, `I`).

The analysis is generated automatically by rules (II–V, secondary dominants, tritone substitutions, backdoor, diminished chords as rootless dominants, blues, deceptive cadences, vamps, modal interchange) and checked against the Jazz Harmony Treebank trees (about 90% of the relations are confirmed). Read it with a critical eye: it is a starting point for discussion, not a final analysis.

## Sources and credits

- **Chord changes**: the JazzStandards repository (JSON format), with data from the [iReal Pro](https://www.irealpro.com/main-playlists) playlists.
- **Rule checking**: D. Harasim, C. Finkensiep, P. Ericson, T. J. O'Donnell, M. Rohrmeier (2020), *The Jazz Harmony Treebank*, Proceedings of ISMIR 2020, pp. 207–215. Licence CC BY-NC-SA 4.0.
- **Tune popularity** (1–5 score): levels 5 and 4 from the number of recordings in the Tom Lord discography (table published by umsl.edu), plus a curated list; levels 3–1 are estimated from the composer.
- The chord representation is modelled on the Hooktheory dataset.

For educational, non-commercial use.
