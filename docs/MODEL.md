# Exact nonogram model

## Tri-state cells

The grid has 36 row-major cells. Index i represents row floor(i/6), column i modulo6 with zero-based internal coordinates. User labels add one to both indices. Allowed values are 0 unknown, 1 ink, 2 explicitly empty. A completely assigned board consists of values 1 or 2 only. The displayed ink and empty marks are actual native tile states; the puzzle contains no separate hidden-rendering layer that could make an incomplete board look solved.

A line is exactly six cells. The filled run extractor walks left-to-right for rows and top-to-bottom for columns, counts consecutive ink values, and closes each group when any non-ink state occurs. For a fully assigned line this gives the exact binary runs. A clue is an ordered array of positive integer lengths; it may be empty to represent zero runs. The sum of run lengths plus the required gaps between consecutive runs must not exceed6. A sequence [2,2] differs from [4] and from [1,3]. Display zero as the text 0, internally [].

## Partial compatibility and completed clue

For a line of six cells there are exactly 64 binary patterns. The model precomputes their positions as fully assigned ink/empty arrays. To check a clue status, consider only patterns whose run lengths are identical to the ordered clue list. An ink or explicitly empty mark must match the same position in the candidate pattern. Unknown accepts either candidate value.

If no pattern satisfies both clue and marks, status is conflict. Otherwise, if the line contains no unknown marks, status is complete. Otherwise status is open. This means a currently visible run matching the clue is not itself enough to mark a line complete. Explicit emptiness matters. A zero clue with six unknown cells is still open; with six explicitly empty cells it is complete; with any ink it conflicts.

The feedback is exact for that individual line but intentionally not a global partial-puzzle solver. Correctly labeled open rows/columns in isolation may still have incompatible cross-interactions elsewhere. No automatic hint, inferred ink or inferred empty cell is committed. Users may overwrite a conflict, clear to unknown, Undo or Reset.

## Global receipt

Each edit triggers six row and six column evaluations. The receipt counts completed and conflicting lines separately, plus ink, marked-empty and unknown cells. The last three counts partition the 36-cell board. The win predicate requires unknown count zero and all twelve line statuses complete. This implies every row and column has the exact run order and count. It does not use a hidden solution bitmap, score, similarity measure or percentage threshold.

A line-local conflict can be repaired immediately. For Window Crest, placing two adjacent ink cells in row1 may be allowed but incomplete. Only after marking the four remaining cells empty is the row complete. Overwriting the first empty with ink can create separated 1,2 runs incompatible with clue2. The model tests that actual mark arrangement, rather than comparing against an undisclosed pattern pixel.

## Catalogue and unique solutions

The runtime catalogue contains IDs, fictional names, six row-run lists and six column-run lists for each of three original plates. It does not contain a solution bitmap. It validates basic type, nonempty labels, unique IDs, clue array dimensions, allowed run lengths and total lengths including gaps. Row clue ink sum must equal column clue ink sum. Equal totals alone are insufficient: the model performs a bounded feasibility search over candidate rows, pruning with remaining compatible column candidates. This integrity check returns a Boolean only; no solution or hint is made available to the app and no cell is filled automatically.

Independent uniqueness proof is separate from that runtime integrity check. The native test constructs all 64 six-character binary strings, derives run lengths with a string regular-expression run matcher, and enumerates every Cartesian combination of row patterns matching the row clues. At each full six-row board it independently extracts six column strings and compares their run lists. This test does not call runtime feasibility search, lineStatus or runtime run detector. The test independently visits 4,025 complete candidate boards across the three plates, finds exactly one board for each clue matrix, and compares all solutions with the independently authored original pattern strings stored only in test code. This proves uniqueness within the complete 6×6 binary domain, not minimum edits, ease, speed, difficulty or any particular logic strategy.

The clue matrices:

| Plate | Rows in order | Columns in order |
| --- | --- | --- |
| Window Crest | 2 / 4 / 6 / 2·2 / 4 / 2 | 2 / 4 / 3·2 / 3·2 / 4 / 2 |
| Stair Relay | 2 / 2 / 2 / 2 / 2 / 6 | 1·1 / 2·1 / 2·1 / 2·1 / 3 / 2 |
| Quiet Kite | 0 / 2 / 4 / 6 / 4 / 2 | 1 / 3 / 5 / 5 / 3 / 1 |

## History and input semantics

A current state contains the chosen plate, current 36-cell array, current-path edit count and a list of previous snapshots. The model rejects invalid tile indices or values. Applying an identical state is a no-op. Successful edits copy the current cell array, change exactly one position, append a snapshot and increment the count. The latest 128 snapshots are retained. Undo restores the latest previous snapshot and decrements the count. If the oldest edits have fallen out of history, Undo may stop while the count remains positive. Reset or selecting a level constructs a fresh blank state and clears history. Brush selection is UI-only and does not count toward history; after Reset and level selection it defaults to Ink. Undo retains the user's currently selected brush.

The application stores tile buttons across edits and updates visible mark, class, accessible name, state and roving focus index. Arrow navigation has row/column boundaries and no wrap. Home/End use the current row ends; with Ctrl they use the board ends. When a solution completes, all 36 native cell buttons are disabled and focus moves to Undo. The model also rejects meaningful changes to a solved state until Undo or Reset. There is no scoring service, timer, external record, real-world operational use, or hidden player tracking.
