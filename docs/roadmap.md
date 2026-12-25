# Educational website roadmap and work checklist

Requested: 2026-10-23. Last updated: 2026-12-10 (Asia/Saigon).

This is the ongoing checklist for the owner's requested improvements. Completed
follow-up implementation is recorded separately below; other tasks remain pending.
Keep student-facing copy in friendly Vietnamese and preserve the working map.

## How to track work

- [x] **FIELD-NOTEBOOK-21 — Complementary page designs.** Give the remaining
  route templates route-specific visual covers, reuse credited photography and
  existing illustrations, and disclose optional detail without removing
  lessons or sources. Cloud Chromium: 30 screen/state captures and 95 locality
  captures; teacher screens signed out. Firebase catalog HTTP status was unavailable on this cloud; a timed-out
  read now shows Retry. Live PDF and panorama playback are unverified.

- [x] **MAP-ATLAS-20 — Full-viewport Đồng Nai atlas.** Open the 95-region map
  immediately, keep the homepage free of document scroll, and open the exact
  locality directly from each polygon. Widen routed content with responsive
  gutters, preserving reading scroll, the menu, search, location, and route
  controls. Verified on the cloud build; no production deployment.

- [x] **TEST-UNIQUE-19 — Distinct questions within each test.** Trace repeated
  Geography 10 prompts to the original Word and published data; retain all source
  records, deduplicate each generated/read set, reject duplicate test publication,
  and sample distinct content from the bank. Verified all 64 sets and scoring/reset
  in local Chrome reading the actual public Firebase catalog. Released and
  verified on the existing custom domain on 2026-12-03.
  [Acceptance and evidence](geography10-question-sets.md#sửa-câu-trùng-ngày-03122026).

- [x] **TEST-DISPLAY-18 — Simpler question display.** Remove the chapter/topic
  and source lines beneath each student question. Verified all 13 questions in
  Bài 6 on production Chrome; question text and answer controls remain usable.

- [x] **UI-TOP-17 — Return to page top.** Show a keyboard-accessible top button
  on long pages, away from Milo and immersive viewer controls. Respect reduced
  motion and clean up scroll listeners. Verified on production Chrome with
  pointer/Enter, restored focus, reduced motion and a 390 px viewport.

- [x] **TEST-SORT-16 — Student test ordering.** Add Vietnamese/numeric title
  ordering A–Z/Z–A and creation time newest/oldest. Retain ordering and visible
  subject/curriculum selections when returning from a test. Regression tests
  and production Chrome checks pass for all four modes and restored filters.

- [x] **TEST-GEO10-15 — Geography 10 question sets.** Extract the supplied Word
  outline into sets by lesson, chapter and original semester exam. Add curriculum
  filters and essay responses with side-by-side reference answers for self comparison,
  excluded from automatic grading. All 64 sets and 420 bank questions published;
  verified locally and on production. [Acceptance and evidence](geography10-question-sets.md).

- Read the relevant section before starting a related task. Keep task IDs stable.
- `[ ]` means acceptance is still pending, including partially implemented work.
  `[x]` means the stated behavior has been implemented and verified.
- When starting work, record the active task IDs and any concrete blocker below.
- Check off each completed task individually and add a completion-log row with
  date, changed files, actual checks/results, and local/committed/deployed state.
  Mark a section complete only when every required task and its acceptance pass.
- Existing code is a starting point, not proof that the requested experience works.
  Recheck it during implementation. Reopen a task if a regression is found.
- Suggestions in section 7 are candidates to select in a future task. Preserve
  the privacy, content, Firebase, and authorization rules in [AGENTS.md](../AGENTS.md).
  Listing a feature here does not provision paid services or deploy changes.

Completed local follow-up: HOME-FULL-04 makes only the home opening full-screen
with its menu over the scenery. Lower home sections and other pages retain
PAGE-STACK-03's shared widths and gaps; explicit home buttons remain removed.
CARD-MOTION-02's rounded content surfaces and native motion remain, alongside
PAGE-SCENERY-01's bounded backgrounds. Checks are recorded below.
Earlier UI-02, UI-03, UI-04 and UI-MOTION-02 acceptance remains
separate; full learning/teacher flows and classroom feedback are not signed off.
The managed Chrome connection is available again; the earlier connection failure
is historical, not a current blocker.

Release on 2026-10-28: UI-POLISH-05 and the integrated pending source/assets are
committed locally as `d269687` and deployed to the existing Vercel production
domain. GitHub rejected the push with HTTP 403: the configured `GoergeNguyen`
account lacks write access to `nhan5199/local-history-geography`. Repository
access or an authorized Git login is needed to finish the push; see the log.

## Follow-up requested on 2026-10-28

- [x] **UI-POLISH-05 — Navigation and lesson discovery.** Make overflowing
  single-row navigation discoverable and keep its current destination visible.
  Group lesson search, region and topic filters with a clear reset and result
  count; support Vietnamese topic search. Use shorter, staggered card entrances
  while preserving section reveals, reduced motion and immediate keyboard access.
  Verified locally: focused/full tests, production build, desktop/phone/tablet
  layouts, keyboard controls, filter/reset states and live reduced motion.

- [x] **HOME-FULL-04 — Full-screen home opening.** Make only the home hero
  edge to edge and at least one viewport tall, with its menu over the scenery.
  Preserve inset lower sections and the aligned page stack on all other routes.
  Verified responsive geometry, screenshots, keyboard navigation, route changes,
  enlarged text, focused/full tests and production build locally; see log.

- [x] **PAGE-STACK-03 — Equal-width page stack.** Put the menu, header banner
  and content in normal document flow with a shared width and visible gaps.
  Separate the lesson catalog banner from its content panel. Remove explicit
  “Trang chủ” buttons/return links while preserving the brand's home link.
  Verify initial load, route changes, narrow layouts, keyboard access and map
  search. Verified locally against the supplied question-page screenshot.

- [x] **CARD-MOTION-02 — Rounded sections, compact header and playful depth.**
  Apply colored rounded catalog sections and inset banner cards; keep the brand
  and navigation on one row, with a scrollable navigation strip on small screens.
  Remove the visible motion toggle and upper-left map menu. Fix map search hit
  testing, strengthen section scroll reveals, and add pointer-driven card depth
  while preserving reduced motion, keyboard controls, viewers and learning flows.
  Verified locally against the five supplied screenshot references; see log.

## Follow-up requested on 2026-10-27

- [x] **PAGE-SCENERY-01 — Section and region backgrounds.** Supersedes the
  site-wide persistence in SITE-SCENE-01: confine the original landscape to the
  first home section; use light backgrounds below it, distinct catalog scenery,
  and sourced local photographs or clearly labeled nature illustrations for
  every map region. Verify bounded depth motion, pause/reduced motion, route
  changes, keyboard access and responsive rendering. Verified locally; see log
  and the latest section in child-friendly-design.md.

- [x] **SITE-SCENE-01 — Site-wide illustrated scenery.** Review the twelve supplied
  design resources and experience reports; selectively apply suitable guidance.
  Reuse the home landscape behind every route and the full catalog scroll area.
  Remove tree/house/river pins, discovery prompts and counters. Keep readable
  surfaces, native motion, persistent pause, keyboard access and reduced motion.
  Verified responsive rendering and route/background behavior; see design notes.

- [x] **HOME-3D-01 — Immersive illustrated home hero.** Stretch the home scene
  across the background with shaded, independently moving depth layers. Overlay
  readable copy and transparent buttons/navigation. The latest user request
  supersedes the original discovery pins with a purely decorative view.
  Verify desktop/phone/tablet, pointer/scroll depth, keyboard controls, pause,
  reduced motion and route navigation. Verified locally in the reconnected managed
  Chrome; preserve the rest of the app. No deployment was performed.

- [x] **UI-MOTION-01 — App-wide UI and native motion implementation.** Refresh
  shared tokens, navigation, home/catalog cards, reading/media surfaces, map and
  region surfaces, Milo and teacher tools. Add progressive scroll reveals, native
  feedback entrances, tactile controls and reduced-motion handling. Preserve
  pre-existing region work, learning/viewer behavior and Firebase contracts.
  Verified by 85 tests and a production build; rendered checks are listed below.
- [ ] **UI-MOTION-02 — Finish rendered acceptance.** Complete tablet, live
  reduced-motion, full keyboard/touch and long-content checks when the supplied
  managed Chrome reconnects. The connection is restored and the new scenery checks
  cover tablet, keyboard, reduced motion and enlarged text. Full learning/teacher
  interaction acceptance and classroom feedback remain separate and pending.

## Follow-up requested on 2026-10-23

- [x] **STRUCT-01 — Consistent feature folders.** Group each page's component,
  template, styles, and tests in its own `pages/<page>/` folder; put loose feature
  data, helpers, type declarations, and configuration in named folders. Update all
  imports, lazy routes, documentation links, and the actual folder structure guide.
- [x] **CARD-01 — Existing lists as image cards.** Update the lesson, game, test,
  book, and panorama catalogs with lightweight illustrations, whole-card native
  links/buttons, clear action labels, hover lift/image feedback, and a press
  animation. Verify keyboard/touch use, reduced motion, responsive layouts, and
  existing loading/error/player behavior. Keep demo content labeled.

- [x] **PLAY-01 — Storybook interaction pass.** Add original cartoon artwork, an interactive home landscape, tactile illustrated activity entries and shared catalog animation; improve navigation and Vietnamese discovery controls. Verify phone/desktop, keyboard/touch, reduced motion, existing map and catalog behavior. See [design notes](child-friendly-design.md).

## Current foundations

Follow-up on 2026-10-24:

- [x] **MILO-01 — Contextual local guide.** Vietnamese/accent-insensitive questions,
  current-page context, follow-ups, grounded source links, public catalog metadata,
  Vietnamese read-aloud, honest unknowns and safe close/reset behavior. No paid AI
  provider, private bank access, or additional catalog reads.
- [x] **PLAY-02 — More images, less text.** Larger illustrated activity tiles,
  shorter home/catalog copy, discovery stars and brief Milo animations. Preserve
  labels, sample notices, keyboard/touch/reduced-motion behavior and responsive layout.

Source inspection on 2026-10-23; these are code findings, not fresh runtime or
production verification. No requested feature group is signed off yet.

| Area | Existing foundation | Remaining requested work |
| --- | --- | --- |
| Lessons | Home page has searchable sample lesson cards; lesson detail routes exist. | Published local content and region connections; dedicated `/lessons` catalog now exists. |
| Games | `/games` lists published games and starts the existing game player. | Improve discovery/filtering and connect games to lessons and regions. |
| Map | Region selection, search, zoom, hover previews, and a compact selection card exist. | Centered click popup, a region hub, popular-place pages, and linked tours. |
| Owl / Milo | Typed questions, sample-lesson passage retrieval, source links, and optional read-aloud exist. | Relevant answers across published site content, page context, and richer animation. |
| Teacher tests | `/questions` lists published Firebase tests; teacher import/bank tools and local scoring exist. | Better discovery and teacher analytics across submissions. |
| Media / loading | Firebase book/panorama catalogs, spherical 360° viewing, lazy routes, and loading/error messages exist. | Place-linked tours, consistent skeletons, and measured performance improvements. |
| UI | Illustrated cards, Vietnamese copy in many areas, animations, and reduced-motion handling exist. | A coherent, more child-friendly experience across all screens. |

Useful implementation references:
[routes](../src/app/app.routes.ts),
[lesson list](../src/app/features/lessons/pages/lesson-list/lesson-list.ts),
[games](../src/app/features/games/pages/games-page/games-page.ts),
[map notes](dong-nai-map.md), [Milo notes](companion.md),
[teacher tests](questions.md), and [media setup](media-library.md).

## 1. Lesson and game list pages

- [x] **CAT-01 — Dedicated lesson catalog.** Add an explicit lesson-list page
  (proposed `/lessons`) with clear navigation from home; preserve existing home
  content and `/lessons/:id` links.
- [ ] **CAT-02 — Useful lesson discovery.** Show title, illustration, short summary,
  topic, region, age/grade suitability, and learning time where verified metadata
  exists. Support search, appropriate filters, reset, and a helpful no-results state.
- [ ] **CAT-03 — Published lesson content.** Connect the catalog/details to validated
  published lessons through the existing repository. Label samples, and distinguish
  loading, empty, unavailable content, and errors with retry.
- [ ] **CAT-04 — Complete the game catalog.** Reuse `/games`; add clear game-type,
  topic/region, and difficulty discovery with descriptive cards. Preserve all six
  existing answer formats and their accessible controls.
- [ ] **CAT-05 — Connect learning activities.** Link lessons to relevant games/tests
  and allow return to the originating list with its search/filter state preserved.

Acceptance: a learner can open both lists from navigation, find an activity, open
it, and return on phone and desktop; missing data and failed requests are honest.

## 2. Map popup, region pages, and visits to popular places

- [ ] **MAP-01 — Centered region popup.** Clicking/tapping a named map region opens
  a centered dialog with its name, verified introduction, image/diagram label,
  close control, and a clear “Khám phá vùng đất” button. Support keyboard activation,
  focus containment/restoration, Escape, and a phone layout; keep pan/zoom working.
- [ ] **MAP-02 — Region content and stable links.** Define a region record keyed by
  the map's existing administrative code, with approved descriptions, media, and
  linked lesson/game/place IDs. Proposed route: `/regions/:regionId`. Handle missing
  or unpublished regions without inventing facts or breaking map selection.
- [ ] **MAP-03 — Region hub.** The popup button opens a separate region page with
  introduction videos, lessons, games, and a “Địa điểm nổi bật” menu. Include clear
  active navigation, breadcrumbs/back-to-map, captions/transcripts for videos,
  and useful empty/error states in each section.
- [ ] **MAP-04 — Popular-place list and child pages.** Give each region a curated
  list of visitor attractions with image, short explanation, and its own page
  (proposed `/regions/:regionId/places/:placeId`). Verify local descriptions and
  sources; describe popularity qualitatively unless visitor figures are sourced.
- [ ] **MAP-05 — Explore each place.** Link actual place-specific spherical 360°
  scenes or an appropriate 3D experience from each place page. Reuse the panorama
  viewer and add connected viewpoints/hotspots for a Google Maps-like movement
  experience where source coverage exists, with mouse, touch, keyboard, and exit
  controls. A single rotatable panorama does not satisfy movement between places.
- [ ] **MAP-06 — Real media and coverage.** Track approved local photos, video,
  panoramas/viewpoints or models, ownership/license, and attribution for each place.
  Load heavy media only when selected; provide a readable alternative on unsupported
  devices. Missing media keeps that place's tour work pending; demos stay labeled.

Acceptance: map → centered popup → region → video/lesson/game/place → immersive
visit → return works for a region with real approved content. Verify every listed
place's promised tour before marking the full content rollout complete.

This request supersedes the earlier compact-card-only behavior described in
[map notes](dong-nai-map.md); update those notes when the popup is implemented.

## 3. Owl / Milo: useful questions, answers, and animation

- [ ] **OWL-01 — Shared site knowledge.** Make approved published lessons, region
  introductions, place descriptions, video transcripts, and useful public activity
  information available to the answer service. Keep private teacher banks and
  unpublished content outside the learner knowledge source.
- [ ] **OWL-02 — Understand typed questions and current context.** Accept free-form
  Vietnamese questions rather than requiring preset prompts. Use the current
  page/selected place and relevant conversation context; handle diacritics,
  reasonable spelling variation, follow-ups, and requests needing clarification.
- [ ] **OWL-03 — Ground answers in the website.** Retrieve relevant published
  information, explain it simply, and link to the supporting page/section. Say
  when the site's content cannot answer a question. Update answers after source
  content changes; avoid unrelated canned responses or invented local facts.
- [ ] **OWL-04 — Choose and implement the answer approach.** Compare an improved
  local retrieval guide with a backend-generated answer service against actual
  question examples. If a provider is chosen, keep credentials server-side, bound
  requests/costs, handle timeouts/cancellation, and document question-data handling.
  Record any paid-service or privacy decision before dependent implementation.
- [ ] **OWL-05 — Expressive, accessible states.** Improve idle/blink, greeting,
  thinking, answering/speaking, success, and unable-to-answer animations. Honor
  reduced motion, stop speech when closed, and keep Milo's dock to one character
  button with the existing close-button/Escape interaction.

Acceptance: try questions drawn from several lessons, regions, places, and site
navigation, plus follow-ups, unknown topics, and unavailable content. Answers must
match visible sources; pending/error states and reopening the panel must work.

## 4. Teacher-established question/test lists and analytics

- [ ] **TEST-01 — Improve the published-test catalog.** Reuse `/questions` and
  the existing teacher publishing workflow. Add suitable topic/region/difficulty
  filters, descriptions, question counts, and shareable test links. Keep private
  question banks separate from published activities.
- [ ] **TEST-02 — Preserve the complete test flow.** Support single-answer,
  multiple-answer, and true/false questions; keep answers editable until one
  “Lưu bài làm” submission grades the test. Include explanations and a full retry.
- [ ] **TEST-03 — Define participation metrics.** Specify starts, submitted
  attempts, completions, average score/percentage, score distribution, and date
  range per test. Explain repeat attempts and test-version changes. The requested
  “total users taking the test” needs an explicit definition: attempts are not
  unique people, and unique students cannot be inferred from local-only results
  without a separate privacy/product decision. Keep that distinction visible.
- [ ] **TEST-04 — Safe aggregate collection.** Design and verify an allowed,
  bounded server-side aggregation path before adding shared statistics. Keep
  individual student results local and collect no student identifiers under the
  current agreement. Validate counts/scores, prevent duplicate submission retries
  and arbitrary counter writes, and document abuse limits and any unmet accuracy
  guarantees. Follow existing Firebase authorization/deployment rules.
- [ ] **TEST-05 — Teacher analytics view.** Show the agreed aggregate counts,
  average score, distribution, and optional per-question difficulty insights with
  date filters. Restrict detailed analytics to authorized teachers; handle no
  submissions, stale/unavailable statistics, and test revisions explicitly.

Acceptance: teacher publishes → learner finds/takes/submits → local feedback
appears → authorized teacher sees the defined aggregates. Verify score math,
retry handling, empty datasets, and denied unauthorized reads/writes. Do not
report an exact unique-user count until its definition and collection are resolved.

## 5. Skeleton loading, performance, and usability

- [ ] **PERF-01 — Measure a baseline.** Record initial load, route navigation,
  layout movement, and heavy-viewer readiness on a representative phone/slow
  connection. Set measurable budgets from that evidence before optimizing.
- [ ] **PERF-02 — Consistent skeletons.** Add layout-matching placeholders to async
  catalogs, region/place pages, tests, and media areas. Reserve image/content space,
  announce loading accessibly, honor reduced motion, and always end in content,
  an empty state, or an actionable error.
- [ ] **PERF-03 — Load only what is needed.** Preserve lazy routes/viewers, size
  images appropriately, bound catalog reads and caches, avoid duplicate requests,
  and clean up viewers/listeners. Preserve PDF image surfaces and bounded page
  preparation required for reliable page turns.
- [ ] **PERF-04 — Verify the improvement.** Compare the same flows/devices against
  the baseline, test slow/offline/failed loads and rapid navigation, and fix stuck
  loading, lost state, unexpected movement, and unclear retry/back controls.

Acceptance: record before/after measurements and observed navigation behavior;
never claim faster performance solely because skeletons are visible.

## 6. A more child-friendly visual design

- [ ] **UI-01 — Research and select a direction.** Create a small mood board from
  internet/Pinterest references and educational sites. Save original source links,
  the useful patterns, and a proposed palette/type/illustration direction before
  implementing a consistent design. Starting references are listed below.
- [ ] **UI-02 — Shared visual language.** Apply readable Vietnamese typography,
  warm colors with sufficient contrast, playful original illustrations, consistent
  cards/spacing, clear navigation, and large touch targets across catalogs, map
  dialogs, region/place pages, tests, games, and teacher screens.
- [ ] **UI-03 — Helpful interaction.** Add purposeful button feedback and section
  reveals, clear selection/success/error states, and supportive copy without
  distracting motion. Preserve visible content without animation support and
  visible keyboard focus with the project's input-modality behavior.
- [ ] **UI-04 — Check the rendered experience.** Review phone/tablet/desktop,
  keyboard-only use, reduced motion, long Vietnamese text, loading/errors, and
  core interactions. Run a small teacher/child usability session when available;
  record actual feedback and any remaining validation gap.

Acceptance: a learner can find a lesson, use the map, ask Milo, and finish a game
or test with clear controls; responsive layouts, focus, and contrast are verified.

Starting references checked on 2026-10-23; proposed adaptations are design ideas,
not a claim that these sites establish the right design for this project:

- [PBS KIDS](https://www.pbskids.org/) offers games/video navigation: investigate
  approachable activity entry points and clear visual grouping.
- [Google Arts & Culture virtual tours](https://artsandculture.google.com/project/virtual-tours)
  groups cultural visits: investigate place discovery and tour entry patterns.
- [Smithsonian Learning Lab](https://learninglab.si.edu/about) links educator and
  grade-based collections: investigate organizing learning resources by audience.

Use references for patterns; create original assets or use media with permission.
Pinterest mood-board selection and visual review remain pending under UI-01.
The 2026-10-23 storybook pass selected and implemented a direction from PBS KIDS,
Duolingo's design article, and educational design galleries; references, palette,
motion rules and scope are recorded in [design notes](child-friendly-design.md).
The broader cross-site UI tasks and classroom feedback remain pending.

## 7. Suggested educational improvements to consider

These are additional proposals, separate from the six requested workstreams.

- [ ] **EDU-01 — Guided learning journeys.** Connect an introduction video, short
  lesson, map/place exploration, practice game, and recap test around one objective.
- [ ] **EDU-02 — Local learning passport.** Save visited places, completed lessons,
  bookmarks, and gentle achievement badges on the device, with a clear reset.
  Explain that progress is specific to that browser/device.
- [ ] **EDU-03 — History timeline and geography comparisons.** Add a sourced
  interactive timeline, “then and now” photos, and simple map-reading activities.
- [ ] **EDU-04 — Inclusive learning supports.** Offer a Vietnamese glossary,
  pronunciation/read-aloud, captions/transcripts, adjustable reading size, and
  text/image alternatives to immersive scenes.
- [ ] **EDU-05 — Classroom lesson packs.** Let teachers assemble existing published
  resources into a sequence and share a link/QR code; offer printable worksheets
  and field-trip observation prompts without requiring student accounts.
- [ ] **EDU-06 — Gentle revision.** Suggest practice from mistakes saved locally,
  give explanatory hints, and allow another attempt without public rankings.
- [ ] **EDU-07 — Content quality workflow.** Give teachers a preview/review process,
  source attribution and review dates, and a way to flag inaccurate content.
- [ ] **EDU-08 — Low-bandwidth access.** Explore optional downloads/offline reading
  for selected small lessons, with visible storage size, refresh, and removal controls.

## Suggested implementation sequence

1. Establish content IDs/relationships and performance baselines (MAP-02, PERF-01);
   select the visual direction (UI-01).
2. Improve lesson/game/test catalogs and shared UI/loading patterns (section 1,
   TEST-01/02, PERF-02, UI-02/03).
3. Complete one real map-to-region-to-place tour, then expand approved content
   coverage (remaining section 2).
4. Connect Milo to the published site knowledge and verify answer quality (section 3).
5. Resolve metric/privacy definitions, then implement and verify teacher aggregates
   (TEST-03/04/05). This can proceed separately from region content work.
6. Complete performance/usability checks (PERF-03/04, UI-04), then select section 7
   proposals based on classroom needs. Verify each earlier feature as it lands.

For behavior changes, run focused checks plus the project's required tests and
production build after integration. For documentation changes, validate the
documentation. Record actual outcomes in the log; implementation does not imply
deployment. Update related feature documentation when its described behavior changes.

## Completed work log

| Date | Task IDs | Work and evidence | State |
| --- | --- | --- | --- |
| 2026-12-10 | FIELD-NOTEBOOK-21 | Redesigned all 12 non-map layouts and three representative states in the restored full-viewport worktree, preserving 95 localities, Firebase, book/360 controls and lesson copy. Angular production build, 217/217 unit tests. Cloud Chromium verifies five unchanged no-scroll home viewports, both responsive widths, navigation/content and media retry checks, and captures all 95 locality title/route pairs. | Cloud only; no Git push, production deployment, or teacher authentication. |
| 2026-12-10 | MAP-ATLAS-20 | Updated shared app shell, map layout/camera, locality focus and regression tests on verified Git base 52183b2. Production build completes; 216/216 unit tests pass. Cloud Chromium: 5 viewport sizes (320–1920 px) without document scroll, 36 route/viewport layouts without horizontal overflow, 9 navigation/drawer/direct-load checks, no uncaught JS errors. Firebase, route data and borders unchanged. | Cloud-only; not pushed or deployed. |
| 2026-12-03 | TEST-UNIQUE-19; production release | Pushed fix b016280 to origin/main and verified the remote SHA. Built the exact staged tree independently of pending UI/content edits: 212/212 Angular tests, 8/8 publisher checks and production build pass. Promoted dpl_GBNVfB3N4fQskgiTpdZXnWnMMJY4 on the existing Vercel project. The custom domain matches all 84 artifact SHA-256 hashes and 10 SPA routes; normalized live Firebase data matches all 64 clean source sets. Owner Chrome catalog shows corrected counts, including Bài 1 at 10 questions. [Evidence](geography10-question-sets.md#phát-hành-bản-sửa-ngày-03122026). | Committed, pushed and deployed. No Firebase data/rule writes; unrelated working changes preserved. |
| 2026-12-03 | TEST-UNIQUE-19 | Confirmed 57 repeated source-content groups in the original Word and 24/64 affected published Geography sets. Keep all 420 source records; remove 114 repeated occurrences from generated sets, normalize legacy reads, reject duplicate publication, and sample distinct bank content. All 214 Angular tests (28 files), 8 publisher checks, reproducible extraction, production build and diff checks pass. Owner Chrome with local frontend read the real public Firebase catalog and completed/submitted/reset all 64 sets without duplicates; reviewed 390px touch/reduced-motion rendering. [Evidence](geography10-question-sets.md#sửa-câu-trùng-ngày-03122026). | Local and tested; not committed, pushed or deployed. No production data/rule writes. |
| 2026-11-30 | TEST-DISPLAY-18 | Removed the chapter/topic and source rows from student question cards as requested in the screenshot. 74/74 question-page tests, including all 64 real Geography sets, and production build passed; existing build warnings remain. Owner Chrome verified all 13 Bài 6 questions hide both metadata rows, with the original prompt and four answer choices present; no console errors. Production matched all 84 file hashes and 10 SPA routes. | Released and verified on the existing custom domain, source 7ce948a, deployment dpl_9o9T3CvcNteYJDB1kBCG9CM5HS2q. Ready for GitHub push; unrelated pending work remains separate. |
| 2026-11-30 | TEST-GEO10-15; TEST-SORT-16; UI-TOP-17 | Published all 64 Geography 10 sets and 420 private bank questions atomically, preserving the previous seven sets. Scoped question rules only; private bank and unbounded/101-item queries remain denied. Verified all published questions against source and idempotent retry. Added four sort modes and corrected visible filter restoration. Added accessible return-to-top with reduced motion. Final 206/206 Angular tests, 5/5 publisher tests, 91 emulator rule checks and production build passed. Final production artifact matches 84 file hashes and 10 SPA routes. Owner Chrome verified all ordering modes, 64 geography cards, filter restoration, opening focus, top-button pointer/Enter and reduced motion at 390 px without horizontal overflow. [Evidence](geography10-question-sets.md). | Production source 888afcc, deployment dpl_Ct64LE1utUYCAQ3gM81TsXJVewyJ on the existing custom domain. Verified for GitHub push with nhan5199; unrelated working changes remain separate. |
| 2026-11-30 | TEST-GEO10-15; Git publication | Owner completed Git Credential Manager authentication for nhan5199. Set the GitHub credential username only in this repository. Pushed all four pending commits, including verified Geography 10 commit 40e8956, to origin/main; a fresh remote read matched full SHA 40e8956c0a0b53a118690a3503a0296b8589f1db. Application source is unchanged from the 202-test/build verification above. | GitHub push succeeded. Prior 403 blocker resolved for Git CLI. Firebase UI/rules/content deployment was not performed in this follow-up. |
| 2026-11-30 | TEST-GEO10-15; student acceptance and Git release | Exercised all 64 shipped sets with real-data DOM checks for correct/wrong/unanswered answers, editable choices, full essay references and retry reset. Native owner Chrome with Firebase emulators completed Bài 40 (4/4, then mixed 1/4), semester exam 01 (16/16 plus two essays), and the largest 54-question chapter (blank 0/42 plus 12 unscored essays). Found and fixed suppressed scrolling when opening, submitting or retrying a long test; verified original scenario after removing preventScroll. Checked keyboard and 200% zoom/450 CSS px layout. Final 202/202 tests (27 files), production build and 91 emulator rule checks passed; existing warnings remain. Independent security/data review found no consequential issue. [Evidence](geography10-question-sets.md). | Verified locally for commit. Push blocked: Git CLI GoergeNguyen HTTP 403 and nhan5199 GitHub integration lacks Git object write access. No production writes or deployment. |
| 2026-11-29 | TEST-GEO10-15 | Extracted all 420 source questions and answers into 64 reusable sets (40 lessons, 14 chapters/general, 10 semester exams); preserved tables and flagged 21 missing SGK dependencies. Added teacher source preview, essay self comparison, curriculum filters, Excel and Firebase validation, 100-slot bounded catalogs. Final 138/138 tests (26 files), production build, 91 emulator rule checks, real teacher import → bank/test persistence → student submission/reset on emulator, desktop/phone screenshots, keyboard and reduced motion passed. Independent app/rules review found and verified a fix for sparse essay answer indices. Existing bundle/style/CommonJS warnings remain. [Evidence](geography10-question-sets.md). | Local and tested; not committed or deployed; no production content writes. |
| 2026-11-29 | TEST-SUBJECT-06 | Added optional per-question subject metadata, suggested/custom teacher subject input, subject-aware import IDs and retry comparisons, bank filtering/manual/random composition, student test/game filters, legacy unassigned grouping and additive Firebase validation. Updated teacher workflows and README. Final full suite: 130/130 tests across 25 files. Production build passes, initial 553.12 kB; bundle/style/CommonJS warnings remain with unchanged budgets. Auth/Database emulators: 62 rule checks pass, covering denied public/nonteacher access, legacy records, valid/custom/80-character subjects, invalid types/whitespace/control characters and atomic writes. Connected Chrome at 390/1440px verified Excel-to-bank-and-test, custom bank-only import, subject-filtered random preview/publish, clearing stale selection on subject change, legacy access, test/game filters, keyboard focus/reset and immediate 3/3 student scoring. Long 80-character labels wrap without page overflow in checked layouts. Independent non-author static review findings were fixed and rechecked; no remaining findings. | Implemented and verified locally. All test writes used localhost emulators. No commit or production deployment; release UI and database rules together. |
| 2026-10-28 | UI-POLISH-05 production release; GitHub push blocked | Committed the integrated UI/region source and required assets as d269687e4e0726bf37efbbbeb40406fbe05fb400. Fresh verification: 105/105 tests across 24 files, production build at 547.28 kB initial size with unchanged size/CommonJS warnings, all 95 map geometries/codes validated, and staged whitespace checks passed. Deployed the tested Build Output API artifact to the existing Vercel project: dpl_7E8rf9FRGRecqbY26GVnYMWdgkTu is READY and owns [local-history-geography.vercel.app](https://local-history-geography.vercel.app). All 59 public files match the compiled artifact by SHA-256; eight direct SPA routes return HTTP 200 and the expected entry HTML. Dedicated managed Chrome verified home, lessons and all 95 map paths at 1440×1000 and 390×844, with no page errors or horizontal overflow, correct overflow controls/active destination, and native keyboard skip-to-main/home-to-catalog navigation. A subsequent screenshot capture stalled and was cancelled; the connection recovered and DOM/keyboard checks completed. GitHub push returned HTTP 403 because the sole configured Git account, GoergeNguyen, lacks repository write access; requested access resolution and did not retry unchanged credentials. | Production deployed and verified; code committed locally, GitHub push pending access. No Firebase service/rule changes or data writes. |
| 2026-10-28 | UI-POLISH-05 | Added bounded overflow arrows and active-route reveal to the single-row navigation. Grouped lesson search/region/topic controls, added an active-filter reset with focus restoration, Vietnamese topic search and a polite result count. Shortened interactive-card reveals to 320ms with bounded lesson stagger, preserving section motion and reduced-motion cleanup. Fixed the pointer search-container outline cascade; reused button/card styles and removed redundant rules to retain the 8 kB hard style cap. Focused tests: 14/14; final suite: 105/105 across 24 files with the existing temporary two-worker config. Production build passes: initial 547.28 kB, lesson stylesheet 7.97 kB; size and CommonJS warnings remain, unchanged thresholds. Managed Chrome: 16 home/lesson/question/map cases at 320/390/768/1440px have no horizontal page overflow, visible active destinations, contained filter inputs and uncovered map search. Native navigation arrows, Tab/Enter, skip-to-main, home-to-catalog, filter/empty/reset and pointer-versus-keyboard focus checked. Live reduced motion has zero running animations and immediate strip scrolling; 200% phone text with a long search has no horizontal overflow and a contained reset. Desktop/phone screenshots and baseline-relative changes reviewed; whitespace and local documentation links checked. See child-friendly-design.md for research and scope. | Local and tested; not committed or deployed. No Firebase writes. |
| 2026-10-28 | Production deployment | Published the current working-tree production build to [local-history-geography.vercel.app](https://local-history-geography.vercel.app) using the existing Vercel project and an isolated Build Output API artifact; deployment dpl_6rBnTrSugxGAwbpmGrZeXv5TFohu is READY and owns the production alias. Build passed with existing size/CommonJS warnings; 100/100 tests across 24 files passed with the established two-worker config. All 59 live files match the compiled artifact; eight direct SPA routes return HTTP 200. Headless Chrome at 1440x1000 and 390x844 renders home, lessons and all 95 map regions with no page errors or horizontal overflow; desktop/phone screenshots reviewed. Git main matches origin at 417319081c557b3ef14fc2467646b386af6fab70. | Deployed and verified; source edits remain uncommitted. Firebase services/rules were unchanged. |
| 2026-10-28 | HOME-FULL-04 | Scoped the absolute menu to home, made the home route frame full width, and sized the hero to a minimum full viewport with measured menu clearance for its copy. Retained inset lower panels and other pages' aligned stack. Managed Chrome: desktop 1440×1000, tablet 768×1024, phones 390×844 and 320×568 have edge-to-edge viewport-height scenery; short landscape 844×390 and 200% phone text grow without clipping or horizontal overflow. Desktop/phone screenshots reviewed. Native keyboard skip and hero-link activation, logo return, lower-section scenery bounds, lesson/question layouts and map search hit testing passed. Focused tests: 5/5; full suite: 100/100 across 24 files with existing temporary two-worker config. Production build passes, initial 542.98 kB, existing size/CommonJS warnings and unchanged thresholds. Reviewed scoped diff, whitespace and local documentation links. | Local and tested; not committed or deployed. |
| 2026-10-28 | PAGE-STACK-03 | Replaced the absolute floating header with normal document flow. Added shared width/gutter/gap tokens and aligned routed pages, banners and content panels; separated the lesson catalog banner from its panel. Removed “Trang chủ” navigation/back/footer links and the book breadcrumb's home entry, preserving the logo's home link. Removed the games component's newly unused RouterLink import. Focused checks: 15 passed. Full suite: 100/100 tests across 24 files with a temporary two-worker config. Production build passes: initial 542.67 kB, existing size/CommonJS warnings and unchanged thresholds. Managed Chrome: all 18 home/catalog cases at 390/768/1440px had matching menu/banner/content widths and left edges, positive gaps, no explicit home buttons and no horizontal page overflow. Desktop widths were 1120px with 32px gaps; phone widths were 358px with 20px gaps (panorama's region filter has a 24px gap). Desktop/phone screenshots reviewed. At 320px and 200% text, question/lesson banners stayed clear and aligned; map search and zoom controls remained uncovered. Keyboard skip/logo navigation and native map search click/type passed. Scoped diff, whitespace and local documentation links checked. | Local and tested; not committed or deployed. |
| 2026-10-28 | CARD-MOTION-02 | Added colored rounded catalog/home panels and inset 1120px banner cards, with the original scenery visible around the compact floating header. Removed the motion toggle and upper-left map menu. Moved map search below the header with a text-scaled minimum clearance; native click/type, accent-free filtering, keyboard selection and Escape work. Added 680ms section depth reveals, bounded mouse card tilt and illustration-only lighting; strengthened scene parallax and limited automatic scenery entrances to 4.8 seconds. Full suite: 100/100 tests across 24 files; temporary two-worker runner config. Final production build passes, initial 542.85 kB, with size/CommonJS warnings and unchanged thresholds. Managed Chrome: 24 route/viewport cases at 390/768/1440px, desktop/phone screenshots, 320px map at 200% text, horizontal keyboard navigation, skip link, live reduced motion, reveal completion, 3D transform and finite ambient checks, and a real panorama canvas. No page overflow in checked cases. Diff, whitespace and local documentation links reviewed. | Local and tested; not committed or deployed. |
| 2026-10-27 | PAGE-SCENERY-01 | Bounded ExplorerScene to the home hero; added white/sage/lilac sections, five distinct catalog landscapes, unique illustrated fallbacks for all 95 map codes, and three locally bundled, credited Commons photos for Trị An, Nam Cát Tiên and Trấn Biên. Reused CSS depth with persistent pause, offscreen/hidden-tab suspension and reduced motion. Region artwork retains the boundary inset. Fixed native map-dialog close ordering so Escape restores region focus. Final full suite: 96/96 tests across 23 files using a temporary two-worker config. Production build passes: initial 542.69 kB, existing warning categories and unchanged thresholds. Managed Chrome: desktop/tablet/phone route layouts, image loading, hero bounds and light lower sections, offscreen pausing, keyboard skip/pause and region-dialog focus restoration, client navigation, live reduced motion, and 200% phone text; no horizontal overflow in checked cases. Reviewed desktop home/catalog/region and phone region screenshots. A screenshot operation stalled; the connection recovered and final interaction checks completed. Scoped whitespace validation passes. | Local and tested; not committed or deployed. |
| 2026-10-27 | SITE-SCENE-01, HOME-3D-01 | Reviewed twelve supplied design repositories and limited experience reports; recorded selected guidance in child-friendly-design.md. Mounted one persistent CSS/SVG landscape in AppShell, removed scene discovery controls, extended readable translucent surfaces across routes/catalogs, retained pause across navigation, suspended scenery on the full-screen map, fixed the current-page skip link and 200% phone header reflow. Final full suite: 90/90 tests across 20 files. Production build passes: initial 535.97 kB; size/CommonJS warnings remain, with unchanged thresholds. Managed Chrome: 24 route/viewport checks at 390/768/1440px; reviewed screenshots, full-scroll backgrounds, keyboard skip/pause, live reduced motion, enlarged text, map dialog, real panorama canvas and PDF spread control. Baseline-relative independent review has no remaining findings; whitespace check passes. Physical-device/classroom and full teacher/player acceptance remain separate. | Local and tested; not committed or deployed. |
| 2026-10-23 | DOC-01 | Recorded all requested workstreams, source-inspected foundations, individual acceptance checklists, and optional educational proposals. Added discovery links in README.md and AGENTS.md. Documentation checks: relative links/anchors, unique task IDs, checkbox/log structure, preserved pre-existing AGENTS.md edits, and whitespace validation. | Local documentation only; no feature implementation, runtime verification, commit, or deployment. |
| 2026-10-23 | STRUCT-01 | Moved 32 files into feature page/data/utils/types/config folders; updated relative imports, lazy route imports, companion notes, this roadmap, and project-structure.md. Verified all move destinations and 11 documentation links; reviewed 23 supporting files and game/test/panorama class bodies for preserved behavior. All 61 tests pass across 14 files; production build passes with size/CommonJS warnings. Initial sandbox test compilation was blocked by filesystem access; validation succeeded with the required compiler access. | Local and tested; not committed or deployed. |
| 2026-10-23 | CARD-01 | Updated lesson, game, test, book, and panorama catalog templates/styles; added the shared native CatalogCard component and four original SVG illustrations. Verified all 61 tests and production build; Chrome passed 10 desktop/phone catalog cases with no runtime exceptions, covering artwork, layout, hover/press, keyboard focus, Enter/Space, reduced motion, touch feedback, and game/test empty/error/disabled states. Reviewed desktop and phone screenshots. | Local and tested; not committed or deployed. |
| 2026-10-23 | CAT-01 | Added `/lessons` using the existing lesson-list component with a focused catalog heading, home/main-navigation links, and detail return links; preserved home content, samples, and lesson URLs. Updated lesson routes, list template/styles/component/test, detail template, and app-shell navigation. All 62 tests pass, including catalog/detail/return routing; production build passes with size/CommonJS warnings. Chrome checks pass at 1440px and 390px with no runtime exceptions, including layout, keyboard, touch, animations, and reduced motion. | Local and tested; not committed or deployed. |
| 2026-10-23 | PLAY-01 | Added ExplorerScene with three native discovery buttons and unique session counts; refreshed home art/activity cards, navigation, Vietnamese filters/reset, shared catalog styling and four original SVG assets. See child-friendly-design.md for researched references and motion rules. All 63 tests pass across 15 files; production build passes with size/CommonJS warnings. Ten catalog browser cases and three home interaction cases pass (1440/768/390px for home), including keyboard/touch, reduced motion and map navigation, with zero runtime exceptions. Reviewed rendered screenshots. | Local and tested; not committed or deployed. |
| 2026-10-24 | MILO-01, PLAY-02 | Added normalized bilingual retrieval, current-page and follow-up context, source-section links, shared Vietnamese lesson passages, bounded public catalog metadata, Vietnamese chat/read-aloud and stale-reply cancellation. Simplified home text, enlarged illustrated activity tiles, added discovery stamps and finite Milo motion; OnPush limits unrelated rendering. All 81 tests pass across 18 files; production build passes with size/CommonJS warnings. Latest Chrome run passes two Milo desktop/phone cases and three home desktop/tablet/phone cases, with zero runtime exceptions; reviewed screenshots. Local observed reply times 106-119 ms include browser polling, not a production/device performance guarantee. Earlier browser timing checks had intermittent timeouts; latest cases completed successfully. | Local and tested; not committed or deployed. |
| 2026-10-27 | UI-MOTION-01; UI-02/03 implementation, UI-04 partial | Refreshed styles.scss, shared Sass surfaces/catalog cards, app shell, home, lesson/detail, games/tests, media/reader, map/region, Milo and teacher/bank UI; added Reveal directive and four lifecycle/accessibility tests. Adapted lesson-search selector and obsolete compact-map assertions to preserve current region-search/dialog behavior, retaining zoom/drag checks and adding dialog link/close/focus assertions. Final full suite: 85/85 tests across 19 files; temporary maxWorkers=2 runner config used after initial worker startup timeouts. Final production build passes: initial 517.21 kB; warning budgets remain for initial/component styles and CommonJS PDF/360 viewers. Reviewed desktop home/lesson and phone lesson screenshots; checked 12 existing routes at 390px without horizontal page overflow and observed keyboard skip-link focus. Document links and whitespace checks pass. See child-friendly-design.md for exact scope and browser limitations. | Local implementation and automated checks complete; not committed or deployed. UI-MOTION-02 remains blocked by the managed Chrome connection. |
| 2026-10-27 | HOME-3D-01 implementation; rendered acceptance pending | Replaced the framed ExplorerScene with full-width shaded SVG artwork in five CSS depth planes; added mouse/scroll depth, ambient movement, scene pause, offscreen/hidden-tab pausing, reduced motion and cleanup. Updated home projection/styles and home-only transparent shell navigation with measured header clearance. Retained discovery prompts, count and links. Full suite: 87/87 tests across 19 files; production build passes, initial 518.75 kB, with size/CommonJS warnings and unchanged thresholds. Desktop/phone development screenshots reviewed; phone prompt/button collision found and corrected. Final phone flow, tablet, live reduced-motion, enlarged-text and keyboard browser checks remain pending after the managed Chrome endpoint disconnected. See child-friendly-design.md for exact scope. | Local and automated-tested; not committed or deployed. Final rendered acceptance remains blocked. |

The 2026-10-23/24 browser checks used local fixtures with Firebase requests isolated and an explicit
panorama viewer double; they do not establish live Firebase behavior, spherical
rendering, or PDF pagination. Existing player logic was preserved and unit-tested.
Those builds warned for the initial bundle (504.11 kB against a
500 kB warning budget), several component styles, and the two CommonJS viewers.

Original feature-group tasks remain pending unless individually checked above.
Add subsequent rows using: date, completed task IDs, changed files, actual check
results, and local/committed/deployed state.

## 2026-12-11 — Đồng Nai notebook and catalog release

- [x] Keep the fullscreen Đồng Nai map; use a winding trail for lessons, directional signs for regions, book-cover opening and a large interactive PDF reader, a centered 360° thumbnail strip, and game doors.
- [x] Show question sets by subject before opening any question. Use a photo when the set title identifies a credited location; otherwise show a subject illustration. Keep source/license credits, direct subject and regional navigation, and a list that grows without an internal scrollbar.
- [x] Verify the production build and 228 automated tests. Chromium checks of the question catalog at 1440, 390, and 320 px covered a 36-set list, no search control, no internal scroll, subject and region selection, row focus restoration, answer feedback, and labeled sample/error handling.
- [x] Verify pointer-only hover, reduced motion, and click/touch controls. Test data was installed only in a disposable QA build; the production build uses the existing authenticated services and public catalog data.


## 2026-12-12 — Shared catalog keyboard audit (isolated MSI)
- [x] Reproduced search covering the newly focused An Lộc summary on narrow screens. Dismiss on focus entering a control outside the toolbar without stealing focus, changing the query or closing on internal tabs.
- [x] Regression failed before the fix, then 229 tests passed and the production build succeeded. Offline localhost smoke: 7 routes at 1366×768, 390×844 and 320×640; no horizontal overflow, homepage fits the viewport. Tested sample quiz, local game door, first lesson, search and keyboard navigation.
- [ ] Verify published books, PDF page drag, multi-photo panorama and live question sets with authorized content before release. Production Firebase, Figma parity and deployment are not part of this check.

## 2026-12-12 — Game ordering: cancel drops outside the list (offline cloud)
- [x] Clear the target when the pointer leaves the list and check the release coordinates before moving a row. Added a regression for all four edges, rapid release and re-entry.
- [x] Bundled Du ngoạn Đồng Nai via /games: unintended reorders 6/6 before, 0/6 after. Six valid drops, two touch cancellations, keyboard arrows, matching, Vietnamese input, full score and replay verified on Chromium. Focused games tests 11/11, production build passed with pre-existing budget and CommonJS warnings.
- [ ] Verify on a physical touchscreen and separately with authorized published content. No deployment in this run.

## 2026-12-12 — Sân chơi: reorder without dragging and type on older browsers (offline cloud)
- [x] Added two named 44 px arrow buttons per row; drag, row arrow keys and buttons share one move operation. Follow the moved row, announce position, disable unavailable moves and restore focus to the next action after checking. Scoring and doors unchanged.
- [x] Reproduced an invisible field and missing feedback when Intl.Segmenter is unavailable. Fall back to a labelled text field; retain grapheme slots where supported. Both paths accept decomposed Vietnamese.
- [x] Verified production build (existing budget/CommonJS warnings), 13 focused tests and 11 local sample runs in Chromium: 10 full scores, one deliberate 50/60. Includes 320/390 touch emulation and 1366 desktop, no unintended reorders in six off-list drops.
- [ ] Verify with real screen readers and phones, long teacher-authored rounds and authorized live content before release. No deployment here.

## 2026-12-12 — Sổ ôn tập: reach every single-choice option by keyboard
- [x] Arrow keys move focus without grading; Enter or Space commits. Pointer selection and explicit multiple-choice confirmation remain unchanged.
- [x] Production build with existing warnings, 10 focused tests and 4/4 localhost sample paths in Chromium (keyboard, mouse and touch emulation). Checked Back, retry, unanswered and scored results.
- [ ] Verify on real devices and with screen readers. Geography 10 collection excluded from this cloud snapshot; no live data or release here.

## 2026-12-12 — Sổ ôn tập and Sân chơi: import and play
- [x] Grid: choose a location on a 3×3 diagram. Group: assign each item to one of two labels. Added Excel rows, validation, keyboard/touch controls, feedback, retry and scoring. No automatic marking for essays. Preserve “Cả 2 phương án trên” in teacher order.
- [x] La bàn Milo and Ba lô trí nhớ (4 demo questions each): 8 demo runs, 32 answers on Chromium 151. Each game scored 40/40 on two emulated phones and desktop keyboard, 30/40 on desktop mouse with a deliberate mistake. Reset and return focus verified. 16 focused tests plus one workbook-to-set check.
- [x] Actual teacher downloads → preview → offline adapter for authorized teacher and DB → reload → 6 review questions, 8 mixed Milo rounds, and 6 legacy game questions. Production build, 72 focused tests and 80/80 on the imported Milo round. Keyboard 1366 and emulated touch 390/320 each reached 5/5, then 0/5 on retry (two wrong, three skipped). Student results stay local.
- [ ] Verify rules in a Firebase emulator before any rollout; coordinate rules and reader versions before publishing grid/group. Physical devices and screen readers remain unverified. No backend calls, publication or deployment.

## 2026-12-12 — Teacher templates at the upload control (offline cloud)
- [x] Access the right question or game .xlsx beside the file picker; downloadable before login and without bank data. Separate Milo examples; instructions are outside the imported Questions rows. Re-selecting an active mode preserves the preview and downloads do not clear import errors.
- [x] Production and offline builds passed with warnings; 73 focused tests passed. Chromium 151: 320/390 touch emulation and 1366 desktop keyboard. 21 downloads with the expected filenames and bytes, nine import previews (60 rows with the right prompt, answers, explanation and difficulty), 12 rejected malformed or wrong-mode files. No real accounts, remote reads/writes or publication.
- [ ] Check on real phones, with screen readers and an authorized Firebase emulator before release. No deployment.

## 2026-12-13 ICT — Teacher import: confirm only the submitted title
- [x] Locked the title while saving. The confirmation uses the trimmed title sent to the library; a failed write keeps all six preview rows and restores editing for retry.
- [x] Delayed local acknowledgement on /teacher, question and game downloads, Chromium 151 keyboard/mouse 1366 and simulated touch 390/320. Incorrect confirmations 6/6 before → 0/6 after, plus 6/6 rejected saves recovered with a renamed retry. 74 focused tests passed; production build passed with existing warnings.
- [ ] Verify on physical devices and a separately authorized emulator before release. Synthetic local adapters only; no external service, real account, push or deployment.

## 2026-12-13 ICT — Teacher import: reopen a corrected workbook
- [x] Re-read same-path .xlsx files through the native picker; preserve the previous selection and draft on cancel. Wrong-mode replacement clears stale rows and prevents saving until corrected.
- [x] Chromium 151 on /teacher (desktop keyboard 1366; emulated touch 390/320): 6/6 stale before, 0/6 after. All 42 stored row IDs derived from the replacement bytes after reload. Empty selection and simulated cancel kept each draft; 6/6 bad replacements blocked, recovered when corrected. 75 focused tests and production build passed with existing warnings.
- [ ] Verify native cancel on real devices and authenticated persistence in an authorized emulator. Synthetic auth and local storage only; no Firebase contacts or deployment.

## 2026-12-13 ICT — Teacher bank navigation while saving
- [x] Defer the transition from /teacher to /teacher/bank until the workbook save clears the bank cache. Keep the error, file, subject, title, import destination and preview when a pending save fails. Scope: this Angular transition only, not page unload or unrelated navigation.
- [x] Chromium 151 via /teacher, using its own question and game XLSX downloads. 1366 desktop keyboard and 390/320 emulated touch: before, 6/6 acknowledged bank-only imports still showed zero rows until refresh; 6/6 rejected publish attempts lost their draft. After, 6/6 showed all six records immediately in the matching bank tab, 6/6 rejected saves retained all six rows and retried to one set. Also 8/8 history-back cases from an already visited bank at 1366/390. Production build passed with existing warnings; 76 focused tests passed.
- [ ] Physical devices and live persistence unverified. Auth and DB were isolated local adapters; no Firebase requests, push or deploy.

## 2026-12-13 ICT — Trục thời gian (local candidate)
- [x] Offer a separate Questions workbook with three fictional school stories (levels 1–3). Reuse single, topic “Trục thời gian” and context; four distinct four-digit years display in chronological order, not to scale. Ordinary single questions keep their existing UI. Keep year choices editable until final submission.
- [x] Chromium 151: /teacher download, file chooser, preview, publish to local adapter, then /questions after full page load. At 1366 desktop keyboard and 390/320 touch, intentional 2/3, wrong-year feedback and retry 3/3. Three bank rows and one published set per isolated run. 78 focused tests and 8 teacher bank navigation cases passed. Production build passed with existing warnings.
- [ ] Verify authenticated persistence and physical devices before release. No live Firebase, push or deploy.

## 2026-12-13 ICT — Văn Miếu Trấn Biên qua bốn mốc (local candidate)
- [x] Added a separate optional three-question workbook under Questions with a guide and provincial sources. Kept all four earlier templates. The existing map entry (26041) and photo remain unchanged. No grade requirement.
- [x] Locally built app: 10 signed-out downloads at 320/1366. Simulated teacher only: pick the native file, preview and save three bank records and one set to the local adapter, reload Questions at 1366/390/320, check the photo and map, intentionally choose 1998 instead of 2002 and retry (2/3 → 3/3). Original answer positions 2/1/4 became 1/3/4 by year. Keep the mobile back-to-top button below the open quiz so it does not cover feedback.
- [ ] Physical devices and authenticated Firebase persistence remain unverified. No push or deployment.

## 2026-12-13 — Teacher bank compatibility
- [x] Keep the standard teacher workbook on the types accepted by both bank and set rules. Block mixed workbooks containing grid/group before a write; keep offline activities and the shared parser intact.
- [ ] Enable grid/group teacher import after separate database rule review and authenticated testing.

## 2026-12-24 ICT — Tiếng Việt 5: ba đề ôn tập cuối học kì I
- [x] Added Bình minh trên hồ Trị An, Ngày hạnh phúc and Sắc màu em yêu to the existing Questions catalogue with their owner-supplied passages, 36 reading questions, exact scoring guidance, and two writing sections. No student identifiers are requested; no Firebase service, rules, or data change.
- [x] Added a typed exam runner for these three whitelisted IDs only: multiple choice, row matching, true/false, ordering, fill, classification, word choice and written responses. Submit once at the end; objective scoring is 2.5, 4 and 5 respectively, not a grade out of eight. Official guide and student's own text remain separate; writing has no supplied official answer. Drafts stay in page memory when returning to the list and are cleared by reload or retry.
- [x] Direct links `?exam=tieng-viet-5-binh-minh-tri-an`, `?exam=tieng-viet-5-ngay-hanh-phuc`, `?exam=tieng-viet-5-sac-mau-em-yeu` accept only known IDs. Original Geography runner remains unchanged. Production build and 77/77 Questions/Geography source tests pass. Browser evidence retained separately; signed-out Cloud remote catalogue read was not confirmed locally.

## 2026-12-25 ICT — Tiếng Việt 5: đọc và làm bài thuận tiện (preview R2)

- [x] Chỉ dành cho ba đề đọc hiểu đã có: desktop từ 1000 px có hai khung cuộn độc lập, bài đọc bên trái và câu hỏi bên phải; trong đề dùng vùng rộng, không che bởi cột danh mục. Danh sách, lọc Tiếng Việt 5, liên kết đề, quay lại và đề Địa lí cũ giữ nguyên.
- [x] Mobile có nút sách nổi phía trái khi tới phần câu hỏi, nằm ngoài vùng trả lời. Mở bài đọc gốc trong hộp thoại native ở giữa màn hình; cuộn nội dung riêng, đóng bằng X/Escape/chạm nền, phục hồi đúng vị trí cuộn và focus; không mất câu trả lời. Bỏ nút cuộn đầu trang nổi che câu trả lời khi làm đề.
- [x] Build production cục bộ thành công. Chromium 151: 6/6 lượt chấm toàn phần/điểm lẻ/bỏ trống trên ba đề (1440/390 px), 9/9 kiểm bố cục ở 1440/1024/768/390/320, lưu nháp khi về danh sách, tự luận và phần viết giữ nguyên; 2/2 lượt đề Địa lí mẫu, 2/2 thao tác nối và kéo thả chuột/chạm, 0 lỗi JavaScript. Không gửi dữ liệu lên Firebase; mạng ngoài bị chặn trong QA.
- [ ] Xem trước ảnh thực tế desktop/mobile để Nhân duyệt. Chưa push/deploy, chưa kiểm trên điện thoại vật lý hoặc trình đọc màn hình thực.

## 2026-12-25 ICT — Sắc màu em yêu: kéo thả trên điện thoại sau khi nhấn giữ (preview)

- [x] Phản hồi iPhone thực tế: nhấn giữ thẻ Câu 3 nhưng không kéo được. Mã trước chỉ dùng PointerEvent và setPointerCapture; một kiểm thử lỗi giả định mất pointercancel tái hiện thứ tự không đổi trên bản R2. Không có thiết bị iOS để xác định nguyên nhân chính xác.
- [x] TouchEvent độc lập với pointer capture: giữ thẻ 220 ms, dừng nếu vuốt sớm quá 9 px (cuộn trang bình thường), sau giữ mới cho kéo; chỉ ngăn touchmove cancelable khi đang kéo, hủy/đổi hướng/đa ngón/ra ngoài danh sách giữ dữ liệu đúng, chặn text selection/callout trong thẻ. Chuột/keyboard, đáp án, kiểu thẻ và bộ đọc giữ nguyên.
- [x] Production build cục bộ pass. Native Chromium 390: giữ và kéo thành công khi pointercancel được chèn và setPointerCapture giả lập không khả dụng; kéo ngược, hủy, thả ngoài, chặn contextmenu, chạm ngắn, vuốt sớm từ thẻ cuộn thật 298px, popup giữ thứ tự/scroll. Desktop chuột + bàn phím + nối giữ nguyên; điểm Câu 3 đúng 1/1. Không lỗi JS; QA chặn mạng ngoài localhost.
- [ ] Chờ Nhân duyệt và xác nhận trên iPhone thật sau khi triển khai. Không có WebKit browser driver/display hoạt động trong Cloud, chưa nghiệm thu Safari/iOS vật lý; chưa push/deploy.

## 2026-12-25 ICT — Bổ sung ba đề lớp 5 (preview)

- [x] Ba mục độc lập từ hai DOCX Nhân gửi: Khúc ca rừng xanh (11 câu đọc hiểu, 8 điểm, hai đề viết chọn một, 10 điểm riêng); Đôi giày ba ta màu xanh (12 câu đọc hiểu, 8 điểm); Toán 5 — Đề kiểm tra thử cuối học kì I, đề 02 (12 câu, 10 điểm). Điểm câu 12 Đôi giày điều chỉnh 1 → 1,5 theo Nhân, các điểm khác giữ nguyên. Phần Toán trắc nghiệm 4 điểm; tự luận 6 điểm tự đối chiếu, không tự chấm.
- [x] Danh mục Tiếng Việt 5 có 5 đề, Toán 5 có 1 đề; ba slug riêng. Giữ nguyên nội dung và chấm của ba đề trước và trình làm bài Địa lí. Bài đọc Tiếng Việt có hai khung độc lập desktop và popup mobile; Toán chỉ có câu hỏi, không có khung/nút sách. Hướng dẫn và bài mẫu chỉ hiện sau nộp, bài học sinh giữ riêng. Ghép đúng 4 cặp Khúc ca với điểm 0,125 mỗi cặp.
- [x] Build production và browser Chromium bản thực cục bộ 6/6 (1440 và 390 px). Tất cả đề mới mở đúng link, đúng số câu; chấm tự động lần lượt 2,5/2,5 (đọc hiểu 8), 4,5/4,5 (đọc hiểu 8), 4/4 (Toán 10); chọn và đổi hai đề viết, lưu nháp từng đề, cả hai bài mẫu hiển thị đúng khi nộp, điểm viết 10 không cộng vào tự động. Mạng ngoài bị chặn, không ghi Firebase; không có lỗi JS/horizontal overflow.
- [ ] Chờ Nhân duyệt ảnh bản cục bộ trước push/deploy. Chưa kiểm thực tế trên iPhone/Safari.

## 2026-12-25 ICT — Bổ sung Bác thợ gốm (candidate)

- [x] Nhập đề đọc hiểu Bác thợ gốm từ DOCX Nhân cung cấp; giữ nguồn thơ Đàm Chu Văn, 12 câu và 8 điểm (mức 1/2/3: 3/3/2). Có 8 câu chọn đáp án, câu 11 nối hai cặp (1–b, 2–a), câu 6/7/12 tự luận hiển thị đáp án/hướng dẫn sau nộp. Câu 6 theo đề mới, không thêm đáp án của câu nối cũ. Tổng tự động 5 điểm; tự luận 3 điểm tự đối chiếu.
- [x] Bổ sung một mục Tiếng Việt 5 trong danh sách hiện có (6 đề Tiếng Việt, 1 đề Toán); không đổi Firebase, các đề trước hay giao diện người dùng. Đường dẫn `?exam=tieng-viet-5-bac-tho-gom`.
- [x] Build production cục bộ qua; 103/103 kiểm thử Questions qua, bao gồm thao tác DOM TestBed mở danh mục, chọn đáp án, nối, nhập tự luận, quay lại giữ nháp, nộp đủ 5/5, nộp điểm lẻ 1/5 và làm lại; kiểm bổ sung khớp đáp án và mức độ.
- [ ] Chưa nghiệm thu Chromium thực/ảnh desktop-mobile: binary Chromium trên Cloud thiếu; cài headless shell CDN trả 403; trình duyệt Cloud không thể kết nối máy chủ localhost, MSI ngoại tuyến. Không push/deploy trước khi Nhân duyệt hoặc kiểm tra được bản thật.

## 2026-12-25 ICT — Đề 05 Sự tích cây lúa và Đề 06 Gốm cổ sông Đồng Nai

- [x] Ghép PDF đề 05 với Word De_05_Su_tich_cay_lua_Dap_an.docx và PDF đề 06 với Word De_06_Gom_co_song_Dong_Nai_Dap_an.docx; mỗi đề 12 câu, 8 điểm, mức 1/2/3 lần lượt 3/3/2; giữ bài đọc, nguồn, chú thích, đáp án, bài mẫu/hướng dẫn đúng tài liệu. Không bổ sung phần viết không có trong PDF.
- [x] Đề 05: câu 1 chấp nhận hai loại củ theo thứ tự bất kỳ, củ mì/củ sắn tương đương, không tính trùng; câu 3 kéo thả chấm 4 vị trí đúng 0,5, 2–3 đúng 0,25, 0–1 đúng 0; câu 6 đa lựa chọn A/D mỗi ý đúng +0,5, sai −0,5, tối thiểu 0. Điểm tự động tối đa 5,5; tự luận câu 7/10/12 tự so sánh 2,5 điểm.
- [x] Đề 06: câu nối 1–b, 2–a; nhập số 1141/1090 với hoặc không có dấu nhóm hàng nghìn; đúng/sai đủ chữ; câu 5 một lựa chọn 1 điểm; câu 11 chọn từ riêng. Điểm tự động 6, tự luận câu 6/12 tự so sánh 2 điểm.
- [x] Bổ sung hai mục Tiếng Việt 5; tổng 8 đề Tiếng Việt, 1 Toán. Giữ đề cũ, luồng đọc/đáp án/nháp, không ghi Firebase. Build production thành công, 110/110 kiểm thử Questions (gồm đủ 24 hoán vị xếp, 16 tập lựa chọn, điểm thành phần và DOM thao tác thực tại TestBed; 0 lỗi).
- [ ] Sau push (theo yêu cầu đưa lên Đồng Nai), xác minh trên tên miền production bằng trình duyệt Cloud. Chưa kiểm trên iPhone vật lý.

## 2026-12-25 ICT — Nút Bài đọc nổi không chiếm lề trên điện thoại

- [x] Nhân báo lỗi trên iPhone thật: khung câu hỏi lệch phải vì SCSS cũ chừa margin-inline-start 32px (30px dưới 360px). Bỏ lề dành riêng; khung bài đọc và câu hỏi dùng cùng chiều ngang. Nút Bài đọc được đặt absolute trong lớp neo fixed kích thước 0, không chiếm ô grid hoặc chiều rộng nội dung; lớp neo không nhận pointer events, nút vẫn nhận click/chạm. Giữ vị trí nổi bên trái khi cuộn, dialog, trạng thái focus, desktop hai khung cuộn và đề Toán.
- [x] Build production thành công và 111/111 kiểm thử Questions qua, xác nhận DOM nút nằm ngoài layout và đề Toán không có nút. Kiểm CSS trong bundle thực: mobile margin 0, lớp neo fixed 0×0, nút absolute.
- [ ] Xác minh production sau push. Chưa kiểm lại trên iPhone vật lý.

## 2026-12-25 ICT — Đọc thành tiếng bài đọc

- [x] Thêm nút Đọc thành tiếng / Dừng đọc bên dưới tên bài trong khung bài đọc và popup mobile qua cùng template; không thêm cho đề Toán. Đọc tên bài và bài đọc tiếng Việt bằng Web Speech API của thiết bị, chia đoạn ngắn để tránh treo đoạn dài; ưu tiên giọng Việt cục bộ nếu có, cho phép chọn URI giọng sau này. Không đọc đáp án, dữ liệu học sinh hoặc tự động phát; không gọi dịch vụ TTS trả phí.
- [x] Hai nút chia sẻ trạng thái đọc; dừng, đọc lại từ đầu, tự kết thúc và hủy khi đóng popup, rời đề hoặc làm lại; báo rõ nếu thiết bị chưa hỗ trợ/không có giọng Việt/lỗi tổng hợp âm thanh. Giữ bản sửa nút Bài đọc nổi và vị trí câu hỏi.
- [x] Build production thành công, 114/114 kiểm thử Questions (gồm thứ tự đoạn đọc, giọng tiếng Việt, start/stop/retry/error/leave và không có nút ở Toán). Kiểm thử speech engine giả lập không chứng minh âm thanh nghe được.
- [ ] Kiểm tra nút trên production, giọng đọc thật phụ thuộc thiết bị; Nhân sẽ chọn giọng sau.

## 2026-12-25 ICT — Prototype công cụ nhập toán học (KHÔNG PUSH)

- [x] Mục Toán 5 dùng bộ nhập chung cho textarea tự luận, trường điền ngắn và trường viết nếu có. Mọi câu hỏi chọn đáp án giữ nguyên. Không đổi Tiếng Việt, cách chấm, dữ liệu hay API. Giữ nguyên lời văn, dấu thập phân, đơn vị, khoảng trắng và phép tính nhiều dòng, không tự tính hộ.
- [x] Nút ký hiệu, form tử/mẫu và phần nguyên/tử/mẫu để chèn tại con trỏ, hỗ trợ chọn nhiều ký tự; xem phân số/hỗn số dạng xếp dọc. Bài làm nguyên văn được giữ lại khi nộp và hiển thị cùng bản trình bày; khóa chỉnh, bỏ toolbar khi nộp, làm lại xóa đáp án. Bản thử không dùng thư viện math runtime mới; MathLive là hướng so sánh nếu cần sửa trực tiếp từng ô công thức.
- [x] Build và 119/119 test Questions pass, trong đó fixture trường điền ngắn và đề Toán thực có 4 tự luận. Native Chromium 158: 1440×900 desktop, 390×844 và 320×640 touch emulation, mỗi viewport thử chèn hỗn số, phân số, dấu phẩy giữa 2 số, giữ các dòng đặt tính, thay câu, trở danh mục rồi mở lại, nộp và làm lại. 0 lỗi trang/overflow. Điểm tự động 0/4 khi bỏ trống 8 câu trắc nghiệm. Không nghiệm thu iOS vật lý.
- [ ] Chờ Nhân xem ảnh prototype, chọn chỉnh sửa hoặc duyệt. Không push, không deploy; main production vẫn 210c3f0e.

### 25/12/2026 – Bản thử 100 câu Toán 5 HKI (chưa push)
- Đọc DOCX nguồn 100 câu, 25 hình gốc, 99 phân số OMML (94 hiển thị đề học sinh); không đưa màu đỏ/lời giải vào đề trước nộp. Toán 5, 10 câu mỗi nhóm, tiến độ giữ nguyên khi đổi nhóm/quay lại.
- Dùng bộ trình bày công thức an toàn không thực thi LaTeX: phân số xếp tử/mẫu có nhãn đọc, hỗn số, đơn vị, số thập phân giữ đúng nguồn. Các câu điền dấu hiện dấu đã chọn ngay vào ô công thức; không chèn HTML tùy ý. Tất cả câu có đáp án gốc, 7 câu mở tự đối chiếu, 93 câu tự chấm (điểm mô phỏng 1/câu, không phải barem in).
- Tệp nguồn màu đỏ chỉ dùng làm đáp án; câu 73c giữ nguyên đề quy chiếu diện tích/chu vi khác đại lượng và đáp án Sai; câu 93 chuyển danh sách phân số gốc thành chọn nhiều. Không thêm Firebase write, không deploy cho tới khi Nhân duyệt.

### 26/12/2026 – Trình bày phân số/hỗn số ngay trong ô làm bài (chưa push)
- [x] Thay ô nhập toán dạng text + bản xem riêng bằng editor văn bản có khối công thức nội tuyến: tử trên gạch/mẫu dưới và phần nguyên căn giữa; chọn khối để sửa/xóa, chèn tại con trỏ, undo/redo, nhập văn bản/dòng mới; dán chỉ văn bản thuần, giữ chuỗi dữ liệu hiện hữu. Tối ưu focus bàn phím và không hiện viền sau chạm/chuột. Không thêm thư viện, không lưu dữ liệu học sinh vào storage hoặc DB, không thay giọng đọc.
- [x] 288/288 kiểm thử nguồn (35 suites) và build production; Chromium headless thực 1440×900, 390×844 và 320×640 touch emulation: chèn ở đầu/cuối/giữa, sửa/xóa, undo/redo, đoạn văn, dòng mới, paste chỉ text, nhập sự kiện IME giả lập, kiểm focus bàn phím, đổi nhóm/rời đề quay lại, nộp khóa ô và lời giải, tài liệu reload giữ quy tắc cũ (xóa bản nháp bộ nhớ). Kiểm ảnh cuối cho thấy phân số nằm trong chính ô nhập; 0 lỗi trang/overflow.
- [ ] Nhân duyệt trước push/deploy. Chưa kiểm trên iPhone vật lý/IME vật lý; định dạng phân số gõ dạng slash tự chuyển khi rời ô; nút chèn và dán chuyển ngay. Không đổi 100 câu và 25 hình nguồn.
