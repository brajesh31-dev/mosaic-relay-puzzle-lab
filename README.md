# Mosaic Relay Puzzle Lab

![Original decorative ink-and-tile register](site/mosaic.svg)

**Find the pattern.** Three original six-by-six nonograms, each with an independently proven single binary solution. Recover the mosaic by marking ink and empty cells according to the twelve row/column run clues. Every mark is genuine local state, every clue is evaluated from the current line, and the game completes only when all thirty-six cells have been explicitly decided and every clue is exact.

This is a quiet, independent fictional puzzle. No timer, ranking, reward system, audio, account, external game service, tracking, uploads or persistent browser storage is included.

## Contents

- [Open locally](#open-locally)
- [Read the clues](#read-the-clues)
- [Play the working plate](#play-the-working-plate)
- [Three unique original mosaics](#three-unique-original-mosaics)
- [Exact completion and line feedback](#exact-completion-and-line-feedback)
- [Concept and original art](#concept-and-original-art)
- [Project guides](#project-guides)

## Open locally

Use Node 20 or later for the dependency-free native tests. Serve the static folder over HTTP:

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. The game loads only the same-origin bundled clue catalogue; file URLs are unsuitable for that fetch. Refresh clears all local state and opens Window Crest. Native browser verification requires a pre-existing Chrome-family executable and pinned test-only Playwright in the approved environment. See [TESTING.md](docs/TESTING.md).

## Read the clues

Each plate is a six-by-six matrix of cells. Every row has an ordered clue list to its left, and every column has an ordered clue list above it. A number denotes the length of a contiguous ink run. Multiple numbers must occur in the stated order, separated by at least one empty cell. Leading and trailing empties may vary. A clue 2 2 in a six-cell line requires two ink groups of length two, separated by one or more empty spaces, not four consecutive ink cells. A zero clue denotes no ink cells at all; its internal run list is empty.

The three cell states are:

- Unknown: the undecided blank tile; neither ink nor proven empty.
- Ink filled: a solid ink mark.
- Marked empty: an explicit cross, meaning the tile is decided not to contain ink.

A completed clue is not just a number of ink cells. The line must be fully decided and its actual ordered consecutive runs must match the exact clue. Unknown cells deliberately remain unresolved even when the current ink pattern happens to match the clue. The game does not reveal a hidden solution, paint tiles automatically or infer correctness based on visual resemblance.

## Play the working plate

1. Select Window Crest, Stair Relay or Quiet Kite. Every new board begins with all 36 cells unknown, zero completed or conflict clues, and zero edits.
2. Choose the Ink, Mark empty or Clear to unknown radio brush. Changing brush alone does not edit the board or increment the counter.
3. Click or tap a tile to apply the selected brush. Keyboard users may focus the board and move the focus with arrows, Home/End, or Ctrl+Home/Ctrl+End, then use Space or Enter to apply the brush. Navigation does not edit cells. Applying the same state again is a no-op with an explicit message; the counter and undo history remain intact.
4. Read the clue indicator. ○ means at least one exact line completion remains possible and some cells are unknown; ✓ means the full line is decided with the correct runs; ! means no binary completion of that line can satisfy both the existing marks and clue. Conflict is informative, not a lock: you may change or erase marks, or Undo.
5. Complete all six row and six column clues and explicitly decide every tile. A full ink pattern with unknown empty positions does not win. When solved, all thirty-six real cell buttons disable, the completion receipt appears, and focus moves to Undo.
6. Undo restores the previous complete state snapshot and decrements the current-path edit count. The latest 128 meaningful edits are retained. Reset restores the selected mosaic's blank state, Ink brush, zero history and zero edits. A new plate also starts blank. The brush itself is not an edit and Undo does not change which brush is selected.

There is no score or minimal move claim. The edit count is the number of meaningful state transitions in the current path, including erasing or changing existing marks; it is not lifetime attempts.

## Three unique original mosaics

| Plate | Ink cells | Explicit empty cells | Solutions independently enumerated |
| --- | ---: | ---: | ---: |
| Window Crest | 22 | 14 | 1 |
| Stair Relay | 16 | 20 | 1 |
| Quiet Kite | 18 | 18 | 1 |

Window Crest uses separated paired runs through its central line and a full-width row. Stair Relay has a rising diagonal staircase of two-cell runs and a solid base. Quiet Kite includes a zero-run row with no ink and a symmetrical wider central band. These are original authored binary patterns; the runtime catalogue contains only their row/column clues, not solution bitmaps or hidden art. The independent exhaustive test checks uniqueness against all feasible row-mask Cartesian products and verifies the column clues, without using the runtime line feasibility function. There are 4,025 complete candidate boards across all three independent enumerations, exactly one satisfying each clue set. Uniqueness does not establish a particular human difficulty, solving strategy, minimal edit count or time.

## Exact completion and line feedback

The run detector counts contiguous Ink values and ends a group whenever the value is unknown or marked empty. For partial-line feedback, the model examines the 64 possible complete six-bit binary lines, filters to those with the actual ordered runs in the clue, and tests compatibility against the already placed states. Unknown accepts either value. Ink allows only ink. Marked empty allows only empty. This determines the clue mark exactly without automatically painting a cell. The inline feedback is line-local; an open clue guarantees a compatible line in isolation, not that the entire current partial board can still reach a global completion.

A complete clue requires no unknowns and exact run lengths. A conflict means no candidate line remains; the game permits correcting it. Completion is all twelve lines complete and zero unknown cells. The runtime validates the bundled clue format, equal row/column totals and existence of at least one complete board before rendering, but never returns or displays the solution. The independent test-only solver separately proves each supplied matrix unique.

```text
    authored row / column clue lists
                |
        validate real clue domain
                |
 tri-state cell edit -> 12 exact line evaluations
                |
       open / complete / conflict
                |
        explicit full-board proof
                |
     all36 decided + all12 complete
                |
      win lock / bounded snapshot undo
```

A worked example: Window Crest row1 requires a run of2. Fill R1C3 and R1C4, then explicitly mark R1C1, R1C2, R1C5 and R1C6 empty. This gives one complete clue, two ink, four empty and 30 unknown. Overpaint R1C1 ink: the row now conflicts, because the run list is 1,2 rather than2. Undo restores the prior exact line. Clear R1C1 to unknown: it is open again, not complete, until explicitly marked again. This demonstrates why counting only ink cells or treating unknown as proven empty would be incorrect.

See [MODEL.md](docs/MODEL.md) for precise line semantics, original clue lists, independent solver, invalid catalogue handling and keyboard history.

## Concept and original art

The official [Global Game Jam history](https://globalgamejam.org/history) lists Lost and Found as its 2021 theme. Mosaic Relay draws only on that broad idea as a conceptual prompt to recover a hidden pattern. It is an independently authored original implementation using general nonogram mathematics, not a participant submission, entrant adaptation, award, affiliation or official project. No entrant source, board, media, image or game asset is used.

The decorative ink plate SVG is original and explicitly not one of the solutions; its geometry is a separate illustrative sample. The game board is rendered from actual cell states and exact clue status. The ink and cross marks are plain graphic forms; the paper and register textures are original CSS. No sound, recorded music, external typeface or protected asset is included.

## Verified hosted preview

The initial exact 28-path source snapshot ([aabe40ec35f9086e296c5d32f1f2b544da17af5f](https://github.com/brajesh31-dev/mosaic-relay-puzzle-lab/commit/aabe40ec35f9086e296c5d32f1f2b544da17af5f)) passed [Pages verification and deployment](https://github.com/brajesh31-dev/mosaic-relay-puzzle-lab/actions/runs/52419599370) and [CodeQL](https://github.com/brajesh31-dev/mosaic-relay-puzzle-lab/actions/runs/52419599213). [Play the hosted puzzle](https://brajesh31-dev.github.io/mosaic-relay-puzzle-lab/).

An independent live browser check completed one Window Crest line with two ink marks and four empty marks: the receipt showed 1/12 complete, 2 ink, 4 empty, 30 unknown, zero conflicts and 6 edits. Overpainting an empty mark with ink produced 0/12 complete, 3 ink, 3 empty, 30 unknown, one conflict and 7 edits; Undo restored the exact previous line and receipt. The full Window Crest was then solved in 36 explicit cell assignments, with 12/12 clues complete, 22 ink, 14 empty, zero unknown and zero conflicts. All 36 native tile buttons became disabled and Undo received focus. Undo restored 10/12 complete, 22 ink, 13 empty, one unknown, zero conflicts and 35 edits; Reset restored the entirely undecided plate with zero edits. Selecting Quiet Kite showed all 36 unknown and its zero-run first-row clue open. The solution bitmap is deliberately not reproduced in this evidence record.

At the verification point, all four independently inspected security alert lists had zero open alerts. These observations describe the tested software snapshot, not a guarantee about future operation or security. The separate broad direct public exact-byte audit and deployed custom-404 audit were deferred due to the environment access boundary; local exact-byte and hosted fixture checks remain distinct.

## Project guides

- [Model, uniqueness and explicit completion](docs/MODEL.md)
- [Original pattern/art provenance](docs/PROVENANCE.md)
- [Keyboard, touch and accessibility](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

Source-preview only. No separate distribution license, package, or release is configured.
