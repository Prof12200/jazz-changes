# Jazz Changes — cadences in the jazz standards, for ear training

A teaching tool for listening to and analysing the harmony of jazz standards.

- **Three levels**: *Beginner* (six common cadences, examples from famous tunes, a quiz with few choices), *Intermediate* (example anthology by formula, quiz on chosen target degrees), *Expert* (the whole catalogue of 23,000+ cadences and 2,700 modal-interchange chords with every filter, anthology, quiz built from the filters).
- **Explore a whole tune, bar by bar**: every one of the 1,382 tunes, with a colour-coded analysis (II, V that resolves, V that does not resolve, backdoor) and secondary keys; for about 140 tunes with an expert tree, a *structure* view with chord weight, progressive reduction and arrows to each chord's goals.
- A reference **tonic** before each cadence, clearly marked as a reference; **Replay II–V only** in the quiz; **?** buttons with help everywhere.
- Every chord can be played, and everything can be transposed to C major / A minor for movable-do work.

The site is static: `index.html` and `app.js` load `tunes.json` (tunes), `cadenze.json` (cadence catalogue), and, for the whole-tune view, `songs.json` (all tunes bar by bar) and `trees.json` (expert trees). To update it, just replace these files.

## How to read the analysis

Each chord symbol shows two levels:
1. its degree in the tune's home key (e.g. `#IVm7b5`);
2. in red, its function in the target key of the cadence (e.g. `II`, `V`, `I`).

The analysis is generated automatically by rules (II–V, secondary dominants, tritone substitutions, backdoor, diminished chords as rootless dominants, blues, deceptive cadences, vamps, modal interchange) and checked against the Jazz Harmony Treebank trees (about 90% of the relations are confirmed). Read it with a critical eye: it is a starting point for discussion, not a final analysis.

## Sources and credits

- **Chord changes**: the JazzStandards repository (JSON format), with data from the [iReal Pro](https://www.irealpro.com/main-playlists) playlists.
- **Rule checking**: D. Harasim, C. Finkensiep, P. Ericson, T. J. O'Donnell, M. Rohrmeier (2020), *The Jazz Harmony Treebank*, Proceedings of ISMIR 2020, pp. 207–215. Licence CC BY-NC-SA 4.0.
- **Hierarchical analysis**: M. Rohrmeier (2020), *The syntax of jazz harmony*, Music Theory and Analysis 7(1); perceptual study: G. Cecchetti, S. A. Herff, C. Finkensiep, D. Harasim, M. A. Rohrmeier (2023), *Hearing functional harmony in jazz*, Musicae Scientiae 27(3), doi:10.1177/10298649221122245.
- **Tune popularity** (1–5 score): levels 5 and 4 from the number of recordings in the Tom Lord discography (table published by umsl.edu), plus a curated list; levels 3–1 are estimated from the composer.
- The chord representation is modelled on the Hooktheory dataset.

For educational, non-commercial use.
