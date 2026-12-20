# OpenPak OpenSplat

OpenSplat is OpenPak's companion web service for Splatoon (Wii U), Splatoon 2 (Nintendo Switch), and Splatoon 3 (Nintendo Switch).

| | |
| --- | --- |
| Network | Wii U and Nintendo Switch |
| Role | Web site: stage rotations, Salmon Run shifts, League Battle & X Power rankings, Splatfest results, active matches, player tags |
| Depends on | [`nn-boss`](https://github.com/openpak/nn-boss), [`nn-account`](https://github.com/openpak/nn-account), [`nn-friends`](https://github.com/openpak/nn-friends), the Splatoon title database ([`nex`](https://github.com/openpak/nex)); optional [`switch-nex`](https://github.com/openpak/switch-nex) and [`news`](https://github.com/openpak/news) (`bcatserve`) for Splatoon 2; optional [`npln`](https://github.com/openpak/npln) (`openpak-splatoon-3`) for Splatoon 3 |
| Image | `ghcr.io/openpak/splatnet` |
| Public host | `splat.openpak.org` |
| Based on | [Pretendo `Splatoon-Website`](https://github.com/PretendoNetwork/Splatoon-Website) (AGPL-3.0) |
| Licence | AGPL-3.0-only |

## What it shows

| Page | Source |
| --- | --- |
| Regular and Ranked Battle stages | `VSSetting.byaml` from BOSS (task `schdat2`, app `rjVlM7hUXPxmYQJh`), decrypted with the BOSS keys and cached for an hour |
| Gatherings | Open sessions in the Splatoon title database (`matchmaking` schema), player names from the account server |
| Friends | Signed in through openpak.org, by the account's Wii U PID; see [Deploy](docs/deploy.md) |
| Profile | Local player tag, equipment usage and rank history from the last 100 signed-in Splatfest reports |
| Splatfest | BOSS event calendar, Judd team totals and NEX individual rankings |
| Splatoon 2 (`/splatoon2`) | Stage rotations & Salmon Run shifts (`bcatserve` `/api/v1/s2/schedules.json`), League Battle rankings, X Power Top 500, Splatfest results, Annie's Gear Shop & OpenPak Rewards Murch gear orders with automatic delivery queue, and PlayLog battle history (`switch-nex` + `rewards`) |
| Splatoon 3 (`/splatoon3`) | Stage rotations (Regular, Anarchy Series/Open, X Battle), Salmon Run / Big Run / Eggstra Work shifts, Challenges, leaderboards & Big Run global Golden Egg counters, Splatfest standings, and GesoTown & OpenPak Rewards Murch/Spyke gear orders with automatic delivery queue (`openpak-splatoon-3` + `rewards`) |

## Run

Use Node.js 22.23.4 or newer in the 22.x line. Run `npm ci`, `npm test` and `npm run build` after dependency changes. Recheck the transitive version overrides when updating Nuxt and its localization module.

```sh
cp example.env .env   # fill it in first
npm ci
npm run build
npm start
```

Settings are in [`example.env`](example.env). The container listens on 8080.

## Docs

- [Deploy](docs/deploy.md)
- [Provenance](docs/provenance.md)

## Licence

AGPL-3.0-only. See [LICENSE](LICENSE).
