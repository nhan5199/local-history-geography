# Region discovery — 2026-10-24

Scope: remove the 360° header entry, consistent floating cards, centered map
dialog, stable region hubs with four activity cards, region discovery in lessons,
games, tests and panoramas, and an interactive-exploration page.

Acceptance:
- Map click/touch/Enter opens a large boundary image, name, introduction and hub
  link. Native modal contains focus, closes on Escape and restores the trigger.
- Each existing map code opens a hub; invalid codes and failed reads have honest
  states. Four cards lead to tests, games, lessons and interactive exploration.
- Region filters use shareable query parameters, support accents and reset, and
  preserve context when returning from lessons. Untagged generic samples are not
  falsely attributed to a locality.
- Interactive exploration reuses spherical panoramas and links to Google Maps
  for place-to-place exploration. In-site Street View requires a configured
  Google Maps Embed API key; coverage is controlled by Google.
- Verify focused behavior, full unit suite, production build, map validation and
  rendered desktop/mobile layouts; update the roadmap with actual results.

Implementation and validation results are recorded below after verification.
