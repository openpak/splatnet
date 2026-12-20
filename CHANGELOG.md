# Changelog — splatnet

Note: the early history below is the upstream project (Pretendo Splatoon-Website);
OpenPak work starts at the port/fork commit.

## Unreleased

- **Gear Shop i18n & server-status polish (`openpak/prds#669`):** added the missing `s2.filter_all` translation across `en_US`/`es_ES`/`ja_JP` (plus a static Vue template key check in `tests/locales.test.ts`), added `s3.shop.redeem_order` for Splatoon 3 unowned Rewards gear buttons, fixed the active class on Splatoon 2 slot filter tabs, and added a clear notice when the Splatoon 2 or Splatoon 3 game server is unreachable.
- **Splatoon 2 automatic Rewards delivery queue (`openpak/prds#654`):** display the player's waiting Murch delivery queue on `/splatoon2?tab=shop`, support removing individual queued items (`DELETE /api/s2/shop/order?index=N`) or clearing the queue (`?scope=queue`), pass `item_id` and `game_ref` on Rewards orders for deduplicated automatic delivery, and update `en_US`/`es_ES`/`ja_JP` shop copy.
- **Splatoon 3 automatic Rewards delivery queue (`openpak/prds#653`):** display the player's waiting Murch/Spyke delivery queue on `/splatoon3?tab=shop`, support removing individual queued items (`DELETE /api/s3/shop/order?index=N`) or clearing the queue (`?scope=queue`), pass `item_id` and `game_ref` on Rewards gear orders for deduplicated auto-delivery, and update `en_US`/`es_ES`/`ja_JP` shop copy.

## v0.8.3 — 2026-12-19

- **Splatoon 3 & Splatoon 2 Gear Shop preview images & catalog filters (`openpak/prds#616`, `openpak/prds#613`):** render Rewards gear PNG preview images on all Splatoon 3 GesoTown and OpenPak Rewards cards (matching all 879 active v11.3.0 items) alongside slot filter tabs, search input, and incremental pagination, plus Splatoon 2 preview art and RomFS-verified Annie drops.

## v0.8.2 — 2026-12-19

- **Splatoon 3 GesoTown & OpenPak Rewards Gear Shop (`/splatoon3?tab=shop`, `openpak/prds#616`):** added the GesoTown & Rewards tab to `/splatoon3` with six deterministic 2-hour rotating GesoTown Daily Drops and the 9-item Splatoon 3 OpenPak Rewards gear catalog, backed by `/api/s3/shop` and `/api/s3/shop/order` (`POST`/`DELETE`) wired to `openpak-splatoon-3` (`/internal/v1/s3/gesotown/{pid}`) and `openpak-rewards` (`/v1/catalog?kind=game_cosmetic`, `/internal/v1/adapter/{shop,redeem}`), with full `en_US`/`es_ES`/`ja_JP` translations.

## v0.8.1 — 2026-12-19

- Build multi-arch release images natively on `ubuntu-24.04` (`amd64`) and `ubuntu-24.04-arm` (`arm64`) runners in `.github/workflows/release.yml`, avoiding QEMU `SIGILL` during Vite bundling.

## v0.8.0 — 2026-12-19

- **Splatoon 3 companion page (`/splatoon3`, `openpak/prds#614`):** added `/splatoon3` with five tabs (Stage Rotations for Regular/Anarchy Series/Anarchy Open/X Battle, Salmon Run / Big Run / Eggstra Work shifts, Challenges, Leaderboards + Big Run global Golden Egg counters, and Splatfest standings), cached server APIs (`/api/s3/{schedule,fests,leaderboards}`) wired to `PN_SPLATOON_WEBSITE_S3_NPLN_URL` (`openpak-splatoon-3`), full `en_US`/`es_ES`/`ja_JP` translations for all 26 VS stages, 7 Salmon Run stages, 7 Big Run stages, and 4 King Salmonids, and graceful degradation when unset.
- **Splatoon 2 companion page (`/splatoon2`, `openpak/prds#613`):** added `/splatoon2` with seven tabs (Stage Rotations, Salmon Run shifts, Pair/Team League Battle rankings, X Power Top 500 by rule/season, Splatoon 2 Splatfest results, Annie's Gear Shop + OpenPak Rewards Murch gear ordering, and PlayLog Battle History), server APIs (`/api/s2/{schedules,league,xpower,splatfest,shop,shop/order,history}`) wired to `bcatserve`, `switch-nex`, and `rewards`, Switch PID capture in OpenPak SSO (`switch_pid`), full `en_US`/`es_ES`/`ja_JP` translations, and graceful degradation when upstreams are unset.

## v0.4.0 — 2026-11-06

- Mongo removed (card openpak/prds#20 follow-up): the `User` collection (pid, splash_tag_classes) was never read, so mongoose, the connection and `PN_SPLATOON_WEBSITE_MONGO_URI` are gone. The erase endpoint stays and answers 0 rows (nothing is stored per player).

## v0.3.8 — 2026-11-05

- Account erasure (openpak/prds#120): `DELETE /internal/accounts/{account_id}/data` with `Authorization: Bearer $ACCOUNT_ERASE_KEY` on a separate container-network-only listener (`PN_SPLATOON_WEBSITE_ERASE_PORT`, default 8081; never routed by Traefik). Resolves the account's Wii U PIDs (account core `wiiu` links plus nn-account's resolution service) and deletes their `User` documents. 503 key unset, 401 wrong key, 400 bad id, 502 PIDs unresolvable, 200 `{"service":"splatnet","rows":N}` (idempotent).

## v0.3.6 — 2026-11-04

- docs: README + protocol + deploy only; PRDs move to openpak/prds
- docs: drop time-stamped status notes

## v0.3.7 — 2026-11-04

- Phones: the Regular Battle / Ranked Battle / Gatherings / Friends tabs and the Splatfest picker become one native dropdown below 40rem instead of wrapping onto two lines. Pills stay on desktop.

## v0.3.5 — 2026-11-01

- Sign out ends only this site's session and returns to the home page; it no longer goes through openpak.org's "Sign out of OpenPak?" page, and openpak.org stays signed in. The next Sign in may sign straight back in while openpak.org is signed in

## v0.3.4 — 2026-11-01

- Spanish and Japanese: the "(es_ES)" / "(ja_JP)" placeholder text is replaced by real translations (interface, Splatfest pages, Japanese weapon, sub, special and ability names); gear and Spanish weapon names that have no name we are sure of stay in English
- Fixed the Friends tab label (the locale key was `Friends`, the page asks for `friends`)
- `npm test` fails if a locale has a missing or extra key, or a "(xx_XX)" value

## v0.3.3 — 2026-11-01

- The friends tab shows "Loading..." until the list arrives instead of "No Friends"

## v0.3.2 — 2026-11-01

- Footer line "Part of the OpenPak network" moved to the bottom line, as on the other Open sites

## v0.3.1 — 2026-11-01

- The site's only address is splat.openpak.org (was opensplat.openpak.org): sign-in redirect origin and docs
- Footer: "Part of the OpenPak network", linking to openpak.org

## v0.3.0 — 2026-11-01

- Sign-in through openpak.org single sign-on (`/auth/login`, `/auth/callback`, `/auth/logout`; state and PKCE, server-side code exchange). The top bar has the same Sign in button and account chip as openpak.org; the site has no sign-in form
- Friends tab for a signed-in player, from the Wii U PID the account carries; an account with no Wii U linked is told so, with a link to openpak.org
- Removed the upstream access-token sign-in and its profile and tag-theme endpoints. Tag themes are not offered
- New: `SSO_CLIENT_OPENSPLAT_SECRET`, `PN_SPLATOON_WEBSITE_SSO_URL`, `PN_SPLATOON_WEBSITE_SSO_SESSION_KEY`; `npm test`

## v0.2.5 — 2026-11-01

- Same layout as every Open site: the top bar lists only OpenSplat's pages (Rotations, Splatfest); the footer has OpenPak, OpenSplat, Project and Legal columns

## v0.2.4 — 2026-11-01

- Top bar and footer show only the OpenSplat mark and name (no OpenPak logo or "OpenPak /" prefix)

## v0.1.2 — 2026-11-01

- No "not available yet" note for friends and tag themes; the empty-rotation hint drops the BOSS jargon

## v0.1.1 — 2026-11-01

- The "no rotation yet" notices span the page width like the rest of openpak.org (were capped at 36rem)

## v0.2.3 - 2026-11-01

- Page title is "OpenSplat".

## v0.2.2 - 2026-11-01

- OpenSplat mark: favicon, SVG icon, Apple touch icon, 192 and 512 icons; the top bar shows the OpenPak logo, a slash and the OpenSplat mark with the name. Lint fix for the Judd client.

## v0.2.1 - 2026-11-01

- Fix the v0.2.0 image build: Judd client uses plain fetch (the typed $fetch overflowed the type checker in CI). Content as v0.2.0.

## v0.2.0 - 2026-11-01

- New page `/splatfest`: per-team Splatfest results from two sources, Judd's read API (`PN_SPLATOON_WEBSITE_JUDD_URL`, match results the game uploads) and the game server's competition ranking (`ranking_splatoon` tables in the title database). API: `/api/splatfest`.
- The site is now called OpenSplat (the repo, image and directory keep the name splatnet for now): page title, h1, nav, locales, README and docs. Top bar is the OpenPak logo (links to openpak.org), a slash and the name OpenSplat (links to the site home), visible on mobile too; the old mobile `::after` label is gone.
- New hostname `opensplat.openpak.org` next to `splatnet.openpak.org` on the Traefik router. The 301 from the old name waits until the Cloudflare hostname is live (docs/deploy.md).
- Fix: footer showed the raw key `footer.legal.notices`; it is now `footer.legal_notices`, "Trademarks and takedowns", in all locales.
- Fix: the page lede no longer wraps at 44rem; shortened to "Stage rotations, open gatherings and who's playing in Splatoon on OpenPak."
- Checked every `$t()` key in `app/` against all three locales; the only misses are the dynamic `modes.*` and `stages.*` keys and `titles.friends` in es/ja, which fall back to English.

## v0.1.0 — 2026-11-01

- OpenPak fork: openpak.org look and header/footer, self-hosted font, Pretendo branding removed
- Player names from nn-account `GetUserData` (no `GetPNIDs`); BOSS reached by Host header through an internal URL
- Tag-driven ghcr release, `example.env`, docs
- Merge pull request #17 from PretendoNetwork/fix/111497 [82d090e]
- chore: update nodejs version [f2cc751]
- Merge pull request #16 from PretendoNetwork/fix/matrix-cross-browser-support [a5f7715]
- chore: npm audit fix [684bfd7]
- fix: prevent server crash when account server isn't available [417bd8c]
- fix: [Bug]: Odd colored blocks on all screens and the themes selector Fixes #8 [27aad55]
- chore: set read frequently flag to improve bitmap generation performance [d245336]
- chore: swap to includes cause....yeah [2675296]
- fix: desktop safari vs mobile [aeb9e68]
- fix: increase canvas resolution to fix issues on android [63c5c4c]
- Merge pull request #11 from PretendoNetwork/chore/css-cleanup [231fe8b]
- fix: pull mii name from PNID to avoid bug with friends [f05addc]
