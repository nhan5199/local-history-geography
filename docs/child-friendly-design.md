# Little explorer's storybook

Design update requested 2026-10-23: freely improve the UI with cartoon art,
more animation, and interactions for elementary pupils. Preserve the existing
map, lesson content, teacher workflows, and Milo's single-button dock.

The [full-screen home follow-up](#full-screen-home-opening-2026-10-28) puts the menu
over edge-to-edge scenery on home only. Other pages and the lower home sections
retain the [aligned page stack](#aligned-page-stack-2026-10-28). Bounded region
backgrounds, rounded content surfaces and native motion remain; explicit home
buttons, discovery buttons and the visible motion toggle are removed.

## References and selected direction

Reviewed on 2026-10-23:

- [PBS KIDS](https://www.pbskids.org/): clear games/video entry points. Adapt
  recognisable illustrated activity choices with short labels.
- [Duolingo's shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/):
  expressive simple shapes, storytelling, and character personality. Adapt rounded
  silhouettes and friendly faces, with original artwork rather than copied mascots.
- [Children's education design gallery](https://dribbble.com/search/kids-education-website-design):
  visual exploration of illustrated heroes and cheerful activity cards. The gallery
  is inspiration, not usability evidence. Pinterest search did not return a usable
  original board; no Pinterest artwork has been copied.

Palette: forest ink `#294e42`, warm paper `#fffcf2`, sunshine `#ffda75`, sky
`#caebef`, peach and leaf accents. Use existing locally available rounded fonts,
dark text on light surfaces, generous labels, and tactile outlined controls.

## Implementation and acceptance

- Original interactive landscape on home: three native hotspot buttons reveal
  observation prompts and links to map, panorama, and lessons. Count distinct
  explored spots only for the current component session. Label the drawing as
  an illustration, not an actual local map or completed curriculum.
- Short cloud drift and owl blink finish within four seconds. Hotspot focus
  triggers brief ripples/sun movement. No continuous animation, autoplay sound,
  timers, rewards pressure, or added network services.
- Illustrated activity entries and shared catalog artwork; sticker labels,
  paper edges, hover tilt and button press feedback. Motion respects reduced motion.
- Navigation icons retain text labels; keyboard skip link, visible focus,
  large native controls, Vietnamese category labels and empty-search reset.
- Verify home and catalogs at phone/desktop sizes; mouse/touch/keyboard operation,
  reduced motion, no horizontal page overflow, no nested interactive card controls,
  no runtime exceptions. Check the map still opens and existing automated tests.

No claim of classroom validation: testing with children/teachers remains pending.
The full cross-site redesign and region/place pages remain tracked in the roadmap.

## Follow-up: 2026-10-24

Activity entries now use larger illustrations with short labels. Repeated home
marketing text and catalog subtitles are removed; essential names, learning time,
age information and sample notices remain. The interactive scene shows three
discovery stars with a brief pop animation. Milo's panel uses concise Vietnamese,
source buttons and optional follow-up chips, with brief thinking/speaking motion.
Home and Milo use OnPush change detection to avoid unrelated page work during chat.
All animations are finite and honor reduced motion; no animation library was added.

## App-wide refresh: 2026-10-27

Requested: refresh the whole UI using the installed UI/UX guidance and make
interactions more expressive and smooth. Retain the illustrated learning identity,
existing activities, map, Milo's single character button, and teacher workflows.

The local UI/UX catalog's children's education result supported soft, rounded
surfaces and tactile press feedback. Its sales/conversion page pattern was not
appropriate for this app. The implementation combines the existing forest,
sunshine and peach accents with the owner's saved preference for a calm lilac
canvas, white cards, light borders and soft shadows. No external font, illustration,
animation package, new service, or learning feature was added.

- Shared semantic color, surface, typography and motion tokens live in
  [styles.scss](../src/styles.scss). Reusable Sass surface/control rules live in
  [_ui.scss](../src/_ui.scss). Page-specific layouts and answer states remain local.
- Home, lesson catalog/details, games, tests, books/reader, panorama, region pages,
  map controls, Milo and teacher/bank screens use the refreshed visual language.
  Navigation retains text labels and uses original line SVG icons. Phone navigation
  wraps into a visible grid; map zoom controls have 44px targets.
- [Reveal](../src/app/shared/directives/reveal.ts) runs short, one-time scroll
  entrances outside Angular change detection. It observes explicit sections and
  catalog cards, cancels when keyboard focus enters or motion preferences change,
  and disconnects on destruction. Content is visible without observers/animations.
  It replaces the home page's repeated view-check scanning.
- Dynamic game/test feedback and teacher notices use Angular's native
  [enter animations](https://angular.dev/guide/animations). Buttons have press
  feedback; cards retain the existing 8px hover lift with smoother easing. Stage
  lights finish after a short sequence. Reduced motion disables decorative CSS
  animation/transitions and hover/press displacement. Functional map/viewer
  transforms and PDF page rendering remain owned by their existing implementations.
- Input modality handling continues to suppress pointer focus rings/shadows and
  retain keyboard focus. No Firebase data, permissions, billing or deployment
  changes are part of this refresh.

Rendered checks completed before the managed browser disconnected: desktop home
and lesson screenshots at 1440px, lesson layout at 390px, Tab focus on the skip
link, and 12 existing routes at 390px without horizontal page overflow. The route
checks observed actual loading/missing-content states; they do not establish live
catalog success, PDF pagination, spherical rendering, or completed student flows.
The dialog interaction attempt was blocked by the browser disconnection.

Tablet, reduced-motion browser emulation, full keyboard/touch flows, long-content
stress checks and classroom feedback remain pending. Do not infer those results
from unit tests or source inspection. Final automated outcomes and the connection
blocker are recorded in the [roadmap](roadmap.md).

## Home depth follow-up: 2026-10-27

The owner requested that the illustrated home scene stretch across the background,
look three-dimensional, move smoothly, and have readable transparent buttons and
menus over it. This is a focused revision of the supplied home screenshot, not a
new learning feature or a new site structure.

The former framed illustration is replaced by five SVG planes inside a CSS
perspective scene: sky/clouds/sun, distant hills, meadow/river, shaded village/trees,
and foreground foliage. The original, code-native artwork uses gradients, side
faces, shadows and occlusion for an illustrated 3D appearance. This is a layered
CSS/SVG scene, not a WebGL environment. No external asset, dependency or paid
service was introduced.

Home navigation and actions use translucent glass surfaces. The headline remains
HTML over a light reading mist, and the three discovery buttons retain their
original prompts, unique discovery count and activity links. Other routes keep
their normal header. A header ResizeObserver reserves space for the overlaid menu
as its text wraps; phone copy and discovery controls flow in separate rows.

Pointer depth is limited to mouse input on wide screens. Pointer/scroll updates
share a requestAnimationFrame and one geometry read, outside Angular rendering.
Clouds, sunlight and water have restrained ambient motion. The visible scene pause
button stops both ambient and depth movement; reduced motion also disables it.
Motion pauses offscreen or in a hidden tab. Listeners, frames and observers are
cleaned up on destruction. The illustration and controls remain available without
CSS 3D or animation support.

The existing explorer test still checks all three discovery routes and unique
counts. Two additional tests cover batched pointer updates, pause/resume, pending
frame/listener cleanup, and reduced-motion discoveries. Desktop (1440px) and phone
(390px) opening/mid-scroll screenshots were reviewed during development. Phone
geometry checks caught a prompt/button collision; the river button was moved and
the prompt flow was then made responsive to larger text.

The dedicated managed Chrome endpoint disconnected before final tablet,
keyboard-only, live reduced-motion, and enlarged-text rendering checks. The final
phone flow adjustment needs a fresh rendered check after reconnection. These
checks remain pending; unit tests do not replace them. See the roadmap for final
automated outcomes and local/deployment state.

## Site-wide scenery follow-up: 2026-10-27

Historical implementation, superseded by PAGE-SCENERY-01 below.

Requested: carry the home page's illustrated depth and animation throughout the
site, remove the tree/house/river discovery buttons, and keep background imagery
throughout the list pages. Preserve the existing learning and teacher workflows.

One ExplorerScene now lives in AppShell behind every route. Its five SVG planes
stay fixed to the viewport while catalog content scrolls naturally. This preserves
the original sky, hills, river, village and foreground artwork without repeating
SVG definition IDs or adding image downloads. The home hero contains only its
headline and real navigation links. Discovery pins, prompts and counters are
removed. Translucent navigation, banners and calm reading surfaces carry the same
visual language through catalogs, lessons, books, panoramas and region pages.

The header pause control persists across client-side navigation. Background mouse
and scroll depth run outside Angular and share one animation frame. Touch does not
drive pointer depth. Hidden tabs, reduced-motion preferences and the full-screen
map suspend movement; listeners and frames are cleaned up. The map is suspended
because it covers the header control. Mobile scenes use a viewport crop; the header
and labels wrap at larger text sizes. The skip link retains the current path/query
and targets that page's main content.

### Resources reviewed and selected guidance

All twelve exact repository URLs in the supplied screenshot resolved during this
review. These are references, not instructions to install their full toolchains.

| Resource | Assessment and application |
| --- | --- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Applied the installed Angular-compatible guidance for responsive reflow, contrast, keyboard focus and reduced motion. Its local motion query explicitly recommends a readable static state without parallax. |
| [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) | A collection of brand references, rather than executable components. Retained this project's palette and documented its scene and surface rules. |
| [OpenDesign](https://github.com/nexu-io/open-design) | A full design workspace. Its consistency principles fit; adopting a separate workspace is unnecessary for this change. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Applied subject-led imagery and screenshot iteration. Preserved the established illustrated geography theme. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Applied distill/adapt/harden principles: remove redundant controls, reflow the header, protect text readability and inspect keyboard access. |
| [React Bits](https://github.com/DavidHDev/react-bits) | Animation inspiration only. Its React components do not directly fit this Angular application. |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | Applied restrained transform-based motion, fine-pointer hover gating, immediate access to content and reduced-motion behavior. |
| [Hallmark](https://github.com/nutlope/hallmark) | Its quality floor fits: readable text, visible focus, phone layouts and honest content. Preserved the existing theme. |
| [Google DESIGN.md](https://github.com/google-labs-code/design.md) | Used the idea of recording design identity and token rationale in the existing design notes. No new CLI or parallel token source is needed. |
| [GSAP skills](https://github.com/greensock/gsap-skills) | Transform/opacity and lifecycle principles fit. The existing CSS and Web Animations implementation meets the scope without another animation dependency. |
| [Scroll World](https://github.com/oso95/scroll-world) | Its separate mobile composition is relevant. Its generated-video and paid-service pipeline is unnecessary for the existing SVG landscape. |
| [Canvas UI](https://github.com/DavidHDev/canvas-ui) | A framework-neutral GPU effects approach, with experimental HTML-in-canvas support and fallbacks. Kept real HTML above the existing CSS/SVG scene instead of adopting a GPU renderer. |

Read external experience reports as limited examples, not controlled proof of
effectiveness. An [Impeccable review across two projects](https://saramjh.github.io/en-impeccable-review-ai-ui-design/)
describes useful focused critique alongside false positives and process overhead.
A [Taste Skill existing-site test](https://lukashuettis.de/en/videos/taste-skill-tested/)
reports targeted improvements and remaining layout problems needing manual checks.
A [React Bits component review](https://soymarketingultra.com/en/react-bits-review-animated-components-ai/)
flags dependency, touch and reduced-motion concerns in one component snapshot;
that does not establish defects in every component. No reliable comparative
benchmark was established for these twelve resources. The implementation therefore
uses the existing framework and verifies actual behavior in the managed browser.

### Verification and limits

- Focused tests: eight checks for decorative markup, batched input, touch input,
  scroll depth, pause/resume, hidden tabs, reduced motion, teardown, route persistence
  and lesson filtering/navigation. Full suite and build outcomes are in the roadmap.
- Managed Chrome: eight routes (`/`, `/lessons`, `/books`, `/questions`, `/games`,
  `/panorama`, `/teacher`, `/teacher/bank`) at 390, 768 and 1440px. All 24 cases had
  one full-viewport landscape, no discovery controls and no horizontal overflow.
- Reviewed rendered desktop/phone catalog and book screenshots, tablet home,
  region page, and a catalog scrolled to its footer. The background stayed at
  viewport top zero. A 390px, 200% text check found header clipping; after the fix
  the layout and visual viewport were both 390px, with no clipped header/main nodes.
- Keyboard Tab/Enter reached the visible skip link and focused the current page's
  main element. Space operated pause; zero scene animations ran while paused.
  Navigating to books retained the same scene and pause preference. Live reduced
  motion disabled the control and all decorative running animations.
- Smoke checks opened a lesson and region/explore pages, selected a map region and
  closed its dialog with Escape, observed a real panorama canvas, and loaded four
  PDF page images and exercised the next-spread control. These do not replace full
  reader/player or authenticated teacher acceptance. No production writes occurred.
- Existing dirty work was preserved. One read-only helper reviewed the actual
  baseline-relative changes and rechecked its corrected test-text finding.
  No physical device/classroom evaluation, commit or deployment was performed.

## Section and region backgrounds: 2026-10-27

PAGE-SCENERY-01 replaces the persistent background with bounded scenery:

- The original shaded SVG world belongs to the first home section. Its height
  follows the hero, including enlarged text. The following home sections use
  white, light sage and pale lilac backgrounds.
- Lessons, books, tests, games and panoramas each have distinct original SVG
  landscape artwork near the top, fading into the light page background.
  Region-filtered catalogs vary their illustration with the selected map code.
  Detail readers, teacher tools and the full-screen map retain a plain surface.
- All 95 map codes resolve to deterministic region scenery. Trị An uses a photo
  of its reservoir and dam; Nam Cát Tiên uses a park forest photo; Trấn Biên uses
  Bửu Long. Other regions use original nature cartoons, explicitly labeled as
  illustrations rather than photographs or verified reconstructions. The map
  popup and region hero retain a boundary inset alongside the landscape.
- Photos are bundled UI assets selected from Wikimedia Commons, not runtime
  image searches or Firebase media uploads. Only a selected photo is requested.
  Source, author, license, locality matching and display changes are recorded in
  [image credits](../public/scenery/credits.html), linked from the footer. A failed
  photo switches to a nature illustration and its caption changes accordingly.
- Reuse the existing pointer/scroll frame batching and cleanup. Picture scenes
  add a slight CSS perspective tilt and a separate foreground plane. This is
  decorative depth, not a geographic 3D model. The shared pause preference
  survives navigation; offscreen sections and hidden tabs suspend work. Touch
  does not control pointer tilt, and reduced motion provides a static image.
- Closing a region dialog now ends native modal containment before the map
  restores focus. This corrects the Escape focus-return issue found during the
  artwork's keyboard check.

Verification: 20 initial focused checks and eight map/dialog checks passed. The
final full suite passed 96 tests across 23 files with a temporary two-worker
Vitest configuration outside the repository. The production build passed with
an initial 542.69 kB bundle and size/CommonJS warnings; thresholds were preserved.
Managed Chrome checks covered 390/768/1440px route layouts, loaded scene images,
hero bounds and solid lower surfaces, offscreen pause, keyboard skip/pause,
pause across client navigation, region modal Enter/Escape and restored focus,
live reduced-motion changes, and 200% root text on phone home/region pages. No
horizontal overflow appeared in those cases. Desktop home/catalog/region and
phone region screenshots were reviewed. One later screenshot operation stalled;
the browser recovered and final interaction checks completed. A transform
endpoint check disabled its transition temporarily in the browser; it does not
establish a frame-rate guarantee. Final console inspection had no errors across
the retained three navigations. Physical devices, classroom feedback and full
authenticated teacher/player flows were outside this background update.

Changes are local and tested; no commit, deployment or production write occurred.

## Rounded cards and motion: 2026-10-28

CARD-MOTION-02 follows the five supplied screenshots. Catalog groups now sit on
white, sage or lilac panels with rounded corners and padding, including the game
catalog's heading, region filter and cards. Home activities use the same treatment.
Catalog intro banners are centered cards capped at 1120px, with space above them
showing their page's landscape. Reading and answer controls retain their behavior.

The brand and seven navigation links share one floating rounded header card.
The navigation stays on one row and scrolls horizontally on narrow screens;
keyboard focus scrolls the selected link into view. At large text sizes the
brand may elide visually while retaining its full accessible label. The visible
“Dừng chuyển động” control has been removed. Automatic scenery entrances now
finish within 4.8 seconds; subsequent depth movement follows pointer or scroll
input, and reduced motion keeps the static view.

The upper-left map menu is removed. The old search field sat underneath the
header navigation: browser hit testing at its center selected “Giáo viên”.
The header's empty outer area now passes pointer input through, and map search
sits below the header with measured clearance and a text-scaled minimum. This
also protects search during viewport/text resizing. Search still opens its
results, matches unaccented names, fits the chosen region and opens its dialog.

The existing Reveal directive adds a finite 680ms perspective/scale entrance to
sections and cards when they enter view. Pointer-only card tilt is limited to
five/seven degrees, updates once per animation frame outside Angular, and adds
lighting confined to the illustration so text contrast remains intact. Touch,
disabled controls and reduced motion do not drive tilt. Focus and preference
changes reset depth; teardown removes listeners and cancels pending work.
Existing scene planes now have stronger pointer/scroll separation. Content stays
available without animation/observer support and receives no hidden idle loop.

Verification:

- Focused header/map/reveal/hover/lesson checks: 19 passed. The new hover test
  observes frame scheduling after Angular's initial render, avoiding counting
  the framework's own setup frame. An initial combined run had a worker exit;
  the isolated diagnostic and corrected focused run completed successfully.
- Full suite: 100 tests across 24 files passed with a temporary two-worker config
  outside the repository. Final production build passed with initial 542.85 kB;
  size/CommonJS warnings remain and budget thresholds were preserved.
- Managed Chrome: eight routes at 390/768/1440px had no horizontal page overflow,
  kept one navigation row, removed the motion control and showed rounded banners
  where applicable. Desktop banners measured 1120px. Reviewed desktop game/test
  and phone test screenshots.
- Native click/type on map search found Trị An, and Tab/Enter opened its dialog;
  Escape closed it. At 320px and 200% root text, search remained below the header,
  accepted input and found Nam Cát Tiên. Pointer focus had no outline. The phone
  navigation scrolled to the teacher link with visible keyboard focus, and the
  skip link retained the route and focused main content.
- Observed section entrance keyframes and completion, card depth as a 3D matrix,
  automatic scenery finishing, and live reduced motion clearing tilt with zero
  running animations. One native hover-tool attempt timed out while the card was
  entering; subsequent pointer-event/computed-style inspection verified depth.
  A real panorama canvas loaded. The book route opened without overflow, but PDF
  surface loading was not established by that short smoke check.

All changes remain local; no commit, deployment or production write occurred.

## Aligned page stack: 2026-10-28

PAGE-STACK-03 corrects the menu/banner overlap and differing widths shown in the
owner's screenshot. The menu now participates in normal document flow. Main
content no longer relies on a measured-header padding offset to avoid overlap.
One width token, capped at 1120px with responsive gutters, governs both the menu
and routed page frame. Banner and content surfaces fill that same frame. Shared
gaps separate menu → banner → content; rounded corners, backgrounds and existing
interaction motion remain.

The lesson catalog's banner is now a sibling before its content panel, retaining
one heading ID. Books and games no longer insert a home back-link above their
banners. The header home item, footer home return and book-reader home breadcrumb
are also removed. The brand retains its accessible name and home route. Other
contextual links, including returns to the lesson/book libraries, remain.

Validation: 15 focused tests and the full 100-test suite across 24 files passed.
The production build passed with initial 542.67 kB and existing size/CommonJS
warnings; no budget changes were made. All 18 rendered home/catalog checks at
390/768/1440px had matching widths and left edges, positive separation, no explicit
home buttons and no horizontal page overflow. Desktop menu/banner/content widths
were 1120px with 32px gaps. At 390px, widths were 358px and gaps were 20px, except
the panorama region-filter gap of 24px. Desktop and phone question screenshots
were reviewed. At 320px and 200% root text, question/lesson banners stayed aligned
and below the menu, while map search and zoom controls remained uncovered. Native
map search accepted click/type and found Trị An; the keyboard skip link focused
the current main content and the logo opened home. Scoped diff, whitespace and
local documentation links were checked. Full teacher/player and physical-device
acceptance remain outside this layout correction.

Changes remain local and tested; no commit, deployment or production write occurred.

## Navigation and lesson discovery polish: 2026-10-28

UI-POLISH-05 preserves the illustrated identity, full-screen home opening and
single-row menu. Overflowing navigation now has labeled previous/next buttons;
the active destination is revealed horizontally after route changes. Controls
hide when the menu fits, disable at its boundaries and scroll immediately under
reduced motion. The decorative brand mark yields space below 360px.

Lesson search and the existing region filter share a responsive panel above the
topic choices. Visible labels, a polite result count and an active-filter reset
make the state clearer. Reset clears all three filters and returns focus to
search. Topic searches recognize Vietnamese, including accent-free text. Samples
retain their existing content and labels; this does not complete CAT-02/03's
published-content work.

Interactive cards use a shorter 320ms entrance with a small vertical offset;
lesson cards stagger by 45ms, bounded by the existing 240ms limit. Section reveals
retain their existing depth. Focus, preference changes and destruction cancel
reveals; content remains visible when animation support is absent. The existing
pointer-input rule now overrides component search-container outlines while Tab
retains its keyboard indicator. Redundant card and home rules were removed to
keep the lesson stylesheet inside its existing hard cap.

Research checked on 2026-10-28: [Angular's native animation guide](https://angular.dev/guide/animations)
supports retaining CSS/WAAPI motion and native enter behavior rather than adding a
runtime. [web.dev's motion guidance](https://web.dev/learn/accessibility/motion)
informs reduced-motion handling and finite, task-related feedback.
[WAI's page structure tutorial](https://www.w3.org/WAI/tutorials/page-structure/)
informs the labeled search landmark and control grouping. The local UI/UX skill's
active-navigation and context-dependent timing guidance informed this adaptation;
these are design choices for this app, not universal timing requirements.

Validation: 14 focused tests and all 105 tests across 24 files passed; production
build passed at 547.28 kB initial size, with size/CommonJS warnings and unchanged
thresholds. Managed Chrome checked home, lessons, questions and map at 320, 390,
768 and 1440px; no horizontal page overflow, clipped filter inputs or covered map
search. Desktop/phone screenshots reviewed. Native arrows, Tab/Enter, skip link,
home-to-catalog navigation, filter/reset/empty states, pointer and keyboard focus
were checked. Live reduced motion stopped running animations and made strip
scrolling immediate. At 200% phone text, a long search and empty-state reset stayed
within the page; the compact menu continues to use horizontal scrolling.
Physical-device/classroom and full teacher/player acceptance remain separate.
Changes are local and tested; no commit, deployment or Firebase write occurred.

## Full-screen home opening: 2026-10-28

HOME-FULL-04 makes the home hero span the available viewport width from its top
edge, without card corners. Its content has a full-viewport minimum height and
reserves the measured menu height before the heading. The menu overlays this
scenery only on home and scrolls with the opening section. Copy and controls can
grow the hero on short screens or with enlarged text rather than being clipped.
Lower home sections keep their inset rounded panels and gaps. Catalogs and the
map retain their existing menu placement; no navigation or animation was added.

Validation: five focused tests and all 100 tests across 24 files passed. The
production build passed at 542.98 kB initial size with existing size/CommonJS
warnings. Managed Chrome showed edge-to-edge, viewport-height scenery at
1440×1000, 768×1024, 390×844 and 320×568. Short landscape and 200% phone text grew
without horizontal overflow or content clipping. Desktop and phone screenshots
were reviewed. Native keyboard skip-link and hero-link activation, logo return,
lower-section scenery bounds, lesson/question page alignment and uncovered map
search passed. The phone screenshot was delayed but completed. Scoped diff,
whitespace and local documentation links were reviewed. Changes remain local and
tested; no commit, deployment or production write occurred.
