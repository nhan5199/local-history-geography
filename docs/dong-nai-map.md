# Interactive Đồng Nai map

The map opens at `/`. Old `/map` links redirect there with their query and
fragment. The header links to lessons, books, 360° media, tests and games, with
a visible teacher sign-in action. On phones, **Menu** opens the navigation.
The illustrated introduction is available at `/about`.

- **Search.** Find a landmark or any of the 95 xã/phường with or without
  Vietnamese accents. Use Down Arrow to move into the results. Choosing a
  landmark opens its card. Choosing an administrative area frames its boundary
  and opens its region dialog.
- **Địa điểm.** Filter the 24 destinations by geography, history, culture or
  recreation. Click a numbered cluster to list its individual destinations.
  Point to a pin or a list item for a quick preview. A focused pin also shows
  its preview. Tap, click or press Enter for the full introduction, photo
  credit and links to the region, source and Google Maps. Save a place to
  find it under **Đã lưu** on the same browser.
- **Vị trí của tôi.** Allow location access to see Milo at the reported
  position. This button centers the map on Milo. Landmark cards display an
  approximate straight-line distance whenever a location is available.
- **Đường đi.** Plan a route through two to five points in the chosen order.
  Select destinations by name, tap pins or use the crosshair button to pick
  a specific point on the map. With the map focused, arrow keys move the map
  and Enter selects its center. Choose car, bicycle or foot, then select
  **Tìm đường** for the route line, total distance, estimated time and each leg.
  The Google Maps link passes the same destination, travel mode and waypoints.

Drag to pan or use the arrow keys with focus on the map. Zoom with the mouse
wheel, +/− controls or keys, and press 0 to restore the full extent. Each
xã/phường is a separate SVG region with a fixed-width outline. Click, tap or
press Enter on a focused region to open its dialog. Close the dialog with its
button or Escape. Reduced-motion mode updates the view immediately.

Hovering an area with a mouse or pen shows a cursor-adjacent card with its name,
image and introduction. It flips/clamps inside the visible map and disappears
on leave, drag, zoom, scrolling, or Escape. Touch input keeps tap selection.

Each administrative area's default image is a clearly labeled diagram generated
from its actual boundary.
The introduction identifies the administrative unit without inventing local
history or landmarks. Add curated content in `AREA_PROFILES` in
`src/app/features/map/components/area-preview/area-preview.ts`, keyed by administrative code:

```ts
'26068': {
  description: 'Your verified introduction to Biên Hòa.',
  imageUrl: '/images/bien-hoa.jpg', // local file or Firebase Storage download URL
  imageAlt: 'Describe the actual image here',
},
```

The sample URL above illustrates the expected asset path. Broken photo URLs
fall back to the boundary thumbnail with its matching caption and alt text.

Landmark previews and details use the same photograph of the named site. The
catalogue in [`place-photos.ts`](../src/app/features/map/data/place-photos.ts)
links the original files, authors and licenses. Thumbnails are hosted with the
app and may be cropped to fit the card. The image area is omitted when a matching
photo is unavailable or fails to load.

The [Vườn Xoài photograph](https://commons.wikimedia.org/wiki/File:Ph%C6%B0%E1%BB%9Bc_T%C3%A2n,_Bien_Hoa,_Dong_Nai,_Vietnam_-_panoramio_(1).jpg)
shows a boating pond. Its camera position falls within the
[OpenStreetMap boundary of the attraction](https://www.openstreetmap.org/way/974020821).

The interface uses locally bundled [Nunito](https://fonts.google.com/specimen/Nunito)
with Latin, Latin Extended and Vietnamese character sets. The font's
[SIL Open Font License](../public/fonts/nunito/OFL.txt) is bundled with the files.

## Reference sites and interaction decisions

Reviewed 28 November 2026. The following examples informed the map controls
and lesson activities.

| Site | Observed feature | Application to Đồng Nai |
| --- | --- | --- |
| [Google Maps](https://www.google.com/maps/?hl=vi) and [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) | Directions, transport modes and ordered stops. | One route planner with a same-trip Google Maps handoff. |
| [Google Maps saved places](https://support.google.com/maps/answer/7280933) and [marker clustering](https://developers.google.com/maps/documentation/javascript/marker-clustering) | Saved lists and expandable groups of nearby markers. | Browser-local favorites and selectable clusters of real destinations. |
| [National Geographic MapMaker](https://www.esri.com/en-us/industries/k-12-education/mapmaker) | Thematic maps and guided classroom activities. | Four selectable categories for independent exploration. |
| [UNESCO World Heritage Interactive Map](https://whc.unesco.org/en/interactive-map/) | Search and filter places by theme, country and category. | Topic changes update both the map and the place list. |
| [Google Earth Education](https://www.google.com/earth/education/explore-earth/) | Stories and teaching activities tied to places. | Give each pin a short explanation and a source. |
| [Indigenous Peoples Atlas of Canada](https://cangeoeducation.ca/en/maps/indigenous-peoples-atlas-of-canada/) | A map that explains cultural geography through language areas and communities. | Give cultural places their own category and source. |
| [National Library of Scotland](https://www.nls.uk/tools-for-research/family-history/maps/) and [GSI Maps, Japan](https://www.gsi.go.jp/ENGLISH/kihonjyoho-e31002.html) | Compare historic maps or older and newer aerial imagery of the same location. | A classroom comparison activity can use paired, licensed and georeferenced local material when available. |

## Learning-place coordinates

Each entry keeps a source for its description and a reference point within the
associated region of the pinned map. Some pins mark the attraction itself, such
as a summit or island. The description identifies these points and the route
result reports significant gaps between a pin and the nearby routing network.

The original learning points use [Ramsar](https://www.ramsar.org/news/viet-nam-names-its-second-ramsar-site),
[GeoNames](https://www.geonames.org/1588231), [Wikidata](https://www.wikidata.org/wiki/Q10833486),
and public place listings for [Trị An](https://en.wikipedia.org/wiki/Tr%E1%BB%8B_An_Dam),
[Hàng Gòn](https://tanitour.vn/di-tich-khao-co-mo-cu-thach-hang-gon/) and
[Tà Thiết](https://tanitour.vn/dtls-khu-can-cu-ta-thiet-2/).

Additional destination descriptions come from, among others, the
[Đồng Nai tourism portal](https://dongnai.gov.vn/vi/news/Du-lich-Dong-Nai/du-lich-dong-nai-trong-hanh-trinh-dinh-vi-thuong-hieu-du-lich-xanh-ben-vung-57698.html),
the [National Digital Culture catalogue](https://cdt.gov.vn/data/khu-du-lich-buu-long)
and [Di sản Bù Đăng](https://disanbudang.com/).
Representative points were checked against OpenStreetMap for
[Bửu Long](https://www.openstreetmap.org/way/972604563),
[Đá Ba Chồng](https://www.openstreetmap.org/node/9974267816),
[Vườn Xoài](https://www.openstreetmap.org/way/974020821) and
[Sơn Tiên](https://www.openstreetmap.org/way/1163348358).
Other references include the destination's own [Bò Cạp Vàng map](https://bocapvang.net/lien-he/),
[Núi Chứa Chan](https://mapcarta.com/15516082),
[Nam Cát Tiên HQ](https://thuychauecopark.vn/ban-do-vuon-quoc-gia-nam-cat-tien/),
[Chùa Đại Giác](https://thayungkhiem.vn/van-dao/dia-diem/chua-dai-giac-bien-hoa),
public place listings for
[Giang Điền](https://tanitour.vn/thac-giang-dien-giang-dien/),
[Đá Hàn](https://tanitour.vn/thac-da-han-song-trau/),
[Suối Mơ](https://tanitour.vn/khu-du-lich-suoi-mo-2/),
[Thác Mai](https://tanitour.vn/thac-mai-dinh-quan/),
[Đảo Ó](https://tanitour.vn/dao-o-dong-truong/),
[Bù Gia Mập](https://tanitour.vn/vuon-quoc-gia-bu-gia-map/),
[Thác Đứng](https://tanitour.vn/thac-dung/),
[Đồng Xoài](https://tanitour.vn/tuong-dai-chien-thang-dong-xoai-tan-phu/),
and the site maps for
[Sóc Bom Bo](https://disanbudang.com/heritage/khu-bao-ton-soc-bom-bo/) and
[Bù Lạch](https://disanbudang.com/heritage/trang-co-bu-lach/).

## Routing provider and location

`MapLocation` and `RoutePlanner` are scoped to the open map. A location read
requires either an existing browser grant or the explicit **Vị trí của tôi**
or **Tìm đường** action with the device origin. The browser geolocation API
requires a secure context. The app rounds the fix to four decimal places and
keeps it in memory for Milo and the card distances. Cards compute their
distances locally. When the browser reports revoked permission, the app clears
the fix and any route calculated from it. Only saved public place IDs persist
in browser storage.

The device location is the default route origin. Choosing a named or manually
pinned origin uses that point. Edits, reset, leaving Directions or navigating
away cancel pending route requests.

On submission, the selected coordinates go to
[FOSSGIS's OSRM service](https://routing.openstreetmap.de/about.html). FOSSGIS
logs route requests. The form discloses this before submission. The client
sends a request without credentials, uses the caller's origin referrer, and
spaces requests from that browser page by more than a second. Availability is
subject to the public service's usage policy. Production use at higher volume
requires an appropriate routing deployment. Serve the map over HTTPS and allow
cross-origin requests to `routing.openstreetmap.de` if deployment adds a
Content Security Policy.

OSRM returns the shape, distance and duration over
[OpenStreetMap's road network](https://www.openstreetmap.org/copyright).
Estimates follow the chosen mode and the routing graph. The Google Maps
fallback opens on click. For the device origin it leaves the origin parameter
blank so Google can obtain it independently.

## Administrative snapshot

The names/types reflect **30 April 2026**: Thành phố Đồng Nai, **95 units**, of
which **33 are phường** and **62 are xã**. Former districts are not presented as
current administrative units. The extent includes the former Bình Phước and
Đồng Nai provinces.

- [Resolution 30/2026/QH16](https://vanban.chinhphu.vn/?classid=1&docid=218009&orggroupid=1&pageid=27160)
  establishes the city over the unchanged provincial extent.
- [Đồng Nai administrative-reform announcement](https://caicachhanhchinh.dongnai.gov.vn/Pages/newsdetail.aspx?CatId=97&NewsId=1689)
  describes the ten new wards, unchanged territorial extents, effective date,
  and resulting counts.

## Geometry and attribution

`public/maps/dong-nai.json` is a local, projected derivative of the 95 GeoJSON
files in [vietnamese-provinces-database's March 2026 GIS archive](https://github.com/thanglequoc/vietnamese-provinces-database/tree/8b78ba5118715e1fa81769286724db79346abf52/dataset-generation-scripts/resources/gis/geojson_11Mar2026).
The archive identifies **Bando.com.vn** as its original geometry source and
records retrieval on 13 March 2026. Its GIS README refers to the publisher's
usage terms; the repository's MIT code license is not asserted here as a
separate license for that underlying map data.

These are reference boundaries for the learning interface, not an official
cadastral survey. Popup content does not invent population, area, or landmarks.
Geometry has not been surveyed or independently certified by this project.

The generator uses a local equirectangular projection corrected for longitude
scale at the midpoint latitude, with north up, fits the result into 900×900,
and rounds coordinates to 0.2 SVG units. Polygon rings are retained, including
holes; render with `fill-rule="evenodd"`. Display enlargement is temporary and
does not modify the stored geometry.

Administrative labels/codes come from the same pinned repository's structured
unit dataset. Ten ward types are updated from the April resolution. Four source
filename ambiguities have explicit code mappings: Định Quán (26206), Tân Quan
(25351), Lộc Thành (25294, southern polygon), Lộc Thạnh (25280, northern Hoa Lư
border polygon). The source filename is retained with each region for auditing.

## Refreshing the data

```powershell
node scripts/generate-dong-nai-map.mjs
node scripts/validate-dong-nai-map.mjs
```

The generator downloads only Đồng Nai from a pinned source commit and caches
source files under ignored `tmp/dong-nai-source`. It checks all 95 distinct
administrative codes and 33 ward classifications before writing the asset.
To adopt a later reorganization, update the source revision, explicit mappings,
status overrides, snapshot dates and validation assertions together after
checking the corresponding official decision.

The generator writes the point projection alongside the boundary file.
`RegionCatalog` shares one boundary load across routes while the app is open.
The boundary and place data are bundled. Route calculation uses the network
when a user submits a query.
