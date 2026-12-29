# Security and privacy

Mosaic Relay is a static local puzzle. Its only app fetch reads its bundled same-origin clue catalogue. The catalogue is checked for bounded dimensions, valid runs, equal totals, unique identifiers and existence of a complete board. The model validates cell indices and exact tri-state values. No user file uploads, arbitrary code, account, personal information, analytics, transaction, remote ranking, audio, persistent storage or outside computation is implemented. Refresh discards the temporary game state.

The page uses restrictive meta CSP allowing only same-origin scripts, styles, images and catalogue connection. The app builds fixed native DOM elements and text content from validated clue values, not arbitrary user markup or executable patterns. Browser tests check no runtime outside request. No score or prize economy exists.

Use GitHub private vulnerability reporting if enabled for a suspected source defect. Include exact tested snapshot, browser and minimal reproducible fictional behavior, without real private data, credentials or activity involving other systems. Security scans prove only their particular inspected snapshot and are not guarantees of future absence of defects.
