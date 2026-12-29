# Verification and deployment

Run npm test at the repository root using Node 20 or later. Eight native suites test all 64 binary line masks against independent string-run detection, all 729 tri-state lines against 21 distinct valid clues (15,309 line/status evaluations), independent exhaustive row-mask uniqueness (4,025 candidate complete boards across the three supplied matrices), all three explicit 36-cell solution witnesses, line conflict/open/complete and zero-clue semantics, no-op/erase, undo and bounded history, all 36 focus positions with eight navigation combinations (288 checks), invalid states and impossible equal-total clue catalogue, and exact static canonical, CSP and content versions.

The independent row-mask solver constructs binary strings and verifies exact row/column regular-expression runs. At full Cartesian candidate completion it checks all six column clues. It does not reuse the runtime line mask table, runtime run detector, feasibility search, or a hidden runtime answer bitmap. Exactly one completion is independently found for each matrix and verified against the original separately authored test witness. Tests confirm that filling all ink cells without assigning empties does not win, and that a solved state cannot be edited even through direct model invocation.

The actual browser fixture uses pinned test-only Playwright 1.62.1 and an approved existing Chrome-family binary configured as CHROMIUM_PATH. It serves the local known static filenames under the project prefix through an ephemeral loopback HTTP server. Do not install a browser. Eight native journeys cover 1280,768,390 and320 widths with standard and reduced-motion setting. They verify real 36 native buttons and 12 clue markers, actual visible ink and cross marks, coordinate label updates, keyboard focus/Space/Enter/global endpoints, no-op, one fully assigned row with exact completion, a deliberately contradictory mark and repair via undo, erase to unknown, reset, all three actual complete solutions, 36-cell native disabled win lock with Undo focus and disabled click protection, Undo restoring one unknown and two open lines, and the Quiet Kite zero-row conflict/explicit emptiness. Touch solves the filled portion of Window Crest on narrow widths. A separate malformed equal-total impossible catalogue response verifies hidden workspace with disabled level choice, Retry and a real custom404 fixture path.

The fixture verifies no document overflow, outside runtime requests or uncaught errors. Native model/static verification is independent of actual browser availability; a prepared fixture is not completed browser testing until hosted or approved existing local Chrome succeeds. Local exact HTTP checks do not substitute for deployed public checks; the separate broad direct public byte and deployed custom404 audit is deferred under the environment access boundary.

Content-version references use the first twelve hex digits of SHA-256. Update leaf model and catalogue references in app first, then the app hash in index. CSS and independent artwork references are likewise verified, including the 404 style; these identifiers support cache freshness, not cryptographic authentication. JS syntax checks run with node --check. The full-SHA pinned Pages workflow gates deployment on native model tests and actual hosted Chrome, then uploads site-only artifacts; necessary Pages/identity token permission belongs to deploy job. Separate CodeQL scan covers JavaScript/TypeScript and Actions. No license, package, release or external service workflow is included.


## Initial hosted and independent live evidence

The first complete snapshot was aabe40ec35f9086e296c5d32f1f2b544da17af5f with all 28 source paths independently verified against exact Git blob IDs. [Pages run 52419599370](https://github.com/brajesh31-dev/mosaic-relay-puzzle-lab/actions/runs/52419599370) passed its configured native model and actual browser gates and deployment. [CodeQL run 52419599213](https://github.com/brajesh31-dev/mosaic-relay-puzzle-lab/actions/runs/52419599213) passed. All four independently inspected alert lists had zero open alerts. Main was the sole branch, open pull requests and issues were both zero, and repository website/About, sixteen topics, Discussions and branch cleanup were verified.

The visible public game was independently opened and played; the following receipts were observed. The full hidden answer and solution bitmap are deliberately omitted.

| Action | Complete | Ink | Empty | Unknown | Conflicts | Edits |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Decide one Window Crest line | 1/12 | 2 | 4 | 30 | 0 | 6 |
| Overpaint an empty with ink | 0/12 | 3 | 3 | 30 | 1 | 7 |
| Undo | 1/12 | 2 | 4 | 30 | 0 | 6 |
| Complete full Window Crest | 12/12 | 22 | 14 | 0 | 0 | 36 |
| Undo solved state | 10/12 | 22 | 13 | 1 | 0 | 35 |
| Reset | 0/12 | 0 | 0 | 36 | 0 | 0 |
| Select Quiet Kite | 0/12 | 0 | 0 | 36 | 0 | 0 |

At winning Window Crest all 36 actual native tile buttons were disabled and Undo received focus. Selecting Quiet Kite left its first-row zero clue open, because its six cells remained unknown rather than explicitly empty. This is an independent actual browser interaction, separate from the exhaustive local line oracle and hosted complete three-board fixtures. The observed completion counts are not a difficulty, minimum edit, elapsed-time or scoring claim.

The local exact HTTP audit covered ten static file paths, root alias, local custom404 and five unique content-version references. The hosted browser fixture has its own actual catalogue error/Retry and fixture404 verification. The separate broad direct public exact-byte and deployed custom-404 audit remains explicitly deferred due to the environment access boundary, and no successful result for that deferred inspection is asserted. Local and hosted fixture checks are distinct. This documentation-only record leaves runtime, artwork, tests and workflows byte-identical to the initial snapshot; its own triggered hosted gates require separately observed results. No rights grant, package or release is implied.
