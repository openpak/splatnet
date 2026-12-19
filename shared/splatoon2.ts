/* eslint-disable no-restricted-imports -- imported by standalone Node tests without Nuxt aliases */
import type { S2AnnieOffer, S2LeagueBoard, S2ModeKey } from './types/splatoon2';

export const S2_XPOWER_RULE_KEYS: readonly S2ModeKey[] = ['cVar', 'cVlf', 'cVgl', 'cVcl'] as const;

// League Battle and X Power values are stored in tenths on the NEX wire (e.g. 21405 -> "2140.5").
export function formatS2Power(tenths: number): string {
	if (!Number.isFinite(tenths) || tenths <= 0) {
		return '0.0';
	}
	return (tenths / 10).toFixed(1);
}

export function s2RuleKeyFromCode(rule: number): S2ModeKey {
	return S2_XPOWER_RULE_KEYS[rule] ?? 'cVar';
}

// Splatoon 2 leagueType is 0 = Pair, 1 = Team; league_id also commonly ends with P or T.
export function s2LeagueMode(leagueType: number, leagueId = ''): 'pair' | 'team' {
	if (leagueType === 1) {
		return 'team';
	}
	if (leagueType === 0 && leagueId.endsWith('T')) {
		return 'team';
	}
	return 'pair';
}

export function isS2WindowActive(startIso: string, endIso: string, nowMs = Date.now()): boolean {
	const start = Date.parse(startIso);
	const end = Date.parse(endIso);
	return Number.isFinite(start) && Number.isFinite(end) && start <= nowMs && nowMs < end;
}

export function filterS2LeagueBoards(boards: S2LeagueBoard[], mode: 'all' | 'pair' | 'team'): S2LeagueBoard[] {
	if (mode === 'all') {
		return boards.filter(b => b.teams.length > 0);
	}
	return boards
		.map(board => ({
			...board,
			teams: board.teams.filter(team => s2LeagueMode(team.league_type, board.league_id) === mode)
		}))
		.filter(board => board.teams.length > 0);
}

export function s2WeaponLabel(id: number): string {
	if (id === -1) {
		return '?';
	}
	if (id === -2) {
		return '??';
	}
	return `#${id}`;
}

export type S2ParsedGameRef = {
	gearKind: number;
	gearId: number;
	mainSkill: number;
	price: number;
};

// Parses "<gear_kind>:<gear_id>:<main_skill>:<in_game_price>" from OpenPak Rewards game_items.
export function parseS2GameRef(ref: string): S2ParsedGameRef | null {
	const parts = ref.split(':');
	if (parts.length !== 4) {
		return null;
	}
	const nums = parts.map(p => Number(p));
	if (nums.some(n => !Number.isInteger(n) || n < 0)) {
		return null;
	}
	const [gearKind, gearId, mainSkill, price] = nums as [number, number, number, number];
	if (gearKind > 2) {
		return null;
	}
	return { gearKind, gearId, mainSkill, price };
}

export function s2GearKindKey(kind: number): 'shoes' | 'clothes' | 'head' {
	if (kind === 0) {
		return 'shoes';
	}
	if (kind === 1) {
		return 'clothes';
	}
	return 'head';
}

export const S2_SKILL_KEYS: Readonly<Record<number, string>> = {
	0: '0',
	1: '1',
	2: '2',
	3: '3',
	4: '4',
	5: '5',
	6: '6',
	7: '7',
	8: '8',
	9: '9',
	10: '10',
	11: '11',
	12: '12',
	13: '13',
	100: '100',
	101: '101',
	102: '102',
	103: '103',
	104: '104',
	105: '105',
	106: '106',
	107: '107',
	108: '108',
	109: '109',
	110: '110',
	111: '111',
	200: '200',
	201: '201'
};

type AnnieCatalogSeed = {
	id: string;
	name: string;
	brand: string;
	gearKind: number;
	gearId: number;
	price: number;
	skills: number[];
	previewItem: string;
};

const REWARDS_PREVIEW_BASE = 'https://rewards.openpak.org/v1/items';

// Verified against Splatoon 2 v5.5.2 GearInfo_{Head,Clothes,Shoes}.release.byml and SkillInfo.byml.
const ANNIE_CATALOG: readonly AnnieCatalogSeed[] = [
	{ id: 'h-takoroka-mesh', name: 'Takoroka Mesh', brand: 'Takoroka', gearKind: 2, gearId: 1002, price: 2400, skills: [103, 4, 13], previewItem: 'splatoon-2-head-2-1002-12-0' },
	{ id: 'h-studio-headphones', name: 'Studio Headphones', brand: 'Forge', gearKind: 2, gearId: 5000, price: 5600, skills: [13, 101, 4], previewItem: 'splatoon-2-head-2-5000-0-0' },
	{ id: 'h-retro-specs', name: 'Retro Specs', brand: 'Splash Mob', gearKind: 2, gearId: 3000, price: 2500, skills: [101, 0, 5], previewItem: 'splatoon-2-head-2-3000-8-0' },
	{ id: 'h-pilot-goggles', name: 'Pilot Goggles', brand: 'Forge', gearKind: 2, gearId: 3002, price: 8500, skills: [4, 103, 13], previewItem: 'splatoon-2-head-2-3002-10-0' },
	{ id: 'h-special-forces-beret', name: 'Special Forces Beret', brand: 'Forge', gearKind: 2, gearId: 2004, price: 11800, skills: [103, 5, 12], previewItem: 'splatoon-2-head-2-2004-100-0' },
	{ id: 'h-urchins-cap', name: 'Urchins Cap', brand: 'Skalop', gearKind: 2, gearId: 1000, price: 2800, skills: [0, 4, 101], previewItem: 'splatoon-2-head-2-1000-10-0' },
	{ id: 'h-jungle-hat', name: 'Jungle Hat', brand: 'Firefin', gearKind: 2, gearId: 4001, price: 10800, skills: [102, 5, 13], previewItem: 'splatoon-2-head-2-4001-0-0' },
	{ id: 'h-safari-hat', name: 'Safari Hat', brand: 'Forge', gearKind: 2, gearId: 4000, price: 4600, skills: [3, 4, 12], previewItem: 'splatoon-2-head-2-4000-101-0' },
	{ id: 'c-varsity-jacket', name: 'Varsity Jacket', brand: 'Zekko', gearKind: 1, gearId: 5003, price: 13500, skills: [0, 104, 13], previewItem: 'splatoon-2-clothes-1-5003-1-0' },
	{ id: 'c-forge-inkling-parka', name: 'Forge Inkling Parka', brand: 'Forge', gearKind: 1, gearId: 5010, price: 5800, skills: [104, 4, 13], previewItem: 'splatoon-2-clothes-1-5010-3-0' },
	{ id: 'c-black-inky-rider', name: 'Black Inky Rider', brand: 'Rockenberg', gearKind: 1, gearId: 5006, price: 14200, skills: [104, 4, 5], previewItem: 'splatoon-2-clothes-1-5006-10-0' },
	{ id: 'c-takoroka-nylon', name: 'Takoroka Nylon Vintage', brand: 'Takoroka', gearKind: 1, gearId: 5001, price: 11500, skills: [5, 13, 104], previewItem: 'splatoon-2-clothes-1-5001-106-0' },
	{ id: 'c-takoroka-windcrusher', name: 'Takoroka Windcrusher', brand: 'Takoroka', gearKind: 1, gearId: 5018, price: 10200, skills: [4, 0, 104], previewItem: 'splatoon-2-clothes-1-5018-13-0' },
	{ id: 'c-retro-sweat', name: 'Retro Sweat', brand: 'SquidForce', gearKind: 1, gearId: 7002, price: 10800, skills: [13, 3, 104], previewItem: 'splatoon-2-clothes-1-7002-12-0' },
	{ id: 'c-white-tee', name: 'White Tee', brand: 'SquidForce', gearKind: 1, gearId: 1000, price: 2200, skills: [104, 4, 13], previewItem: 'splatoon-2-clothes-1-1000-1-0' },
	{ id: 'c-lumberjack-shirt', name: 'Lumberjack Shirt', brand: 'Rockenberg', gearKind: 1, gearId: 8000, price: 3200, skills: [3, 4, 12], previewItem: 'splatoon-2-clothes-1-8000-0-0' },
	{ id: 's-punk-whites', name: 'Punk Whites', brand: 'Rockenberg', gearKind: 0, gearId: 6006, price: 7600, skills: [109, 4, 110], previewItem: 'splatoon-2-shoes-0-6006-5-0' },
	{ id: 's-blue-moto-boots', name: 'Blue Moto Boots', brand: 'Rockenberg', gearKind: 0, gearId: 6003, price: 12800, skills: [4, 109, 13], previewItem: 'splatoon-2-shoes-0-6003-11-0' },
	{ id: 's-neon-sea-slugs', name: 'Neon Sea Slugs', brand: 'Tentatek', gearKind: 0, gearId: 3002, price: 2800, skills: [12, 109, 4], previewItem: 'splatoon-2-shoes-0-3002-11-0' },
	{ id: 's-pro-trail-boots', name: 'Pro Trail Boots', brand: 'Inkline', gearKind: 0, gearId: 5002, price: 11800, skills: [13, 109, 110], previewItem: 'splatoon-2-shoes-0-5002-11-0' },
	{ id: 's-red-hitops', name: 'Red Hi-Tops', brand: 'Krak-On', gearKind: 0, gearId: 2005, price: 4200, skills: [109, 4, 3], previewItem: 'splatoon-2-shoes-0-2005-11-0' },
	{ id: 's-cyan-trainers', name: 'Cyan Trainers', brand: 'Tentatek', gearKind: 0, gearId: 3004, price: 2800, skills: [4, 110, 111], previewItem: 'splatoon-2-shoes-0-3004-109-0' },
	{ id: 's-red-work-boots', name: 'Red Work Boots', brand: 'Rockenberg', gearKind: 0, gearId: 6002, price: 13000, skills: [109, 13, 5], previewItem: 'splatoon-2-shoes-0-6002-9-0' },
	{ id: 's-le-lotops', name: 'LE Lo-Tops', brand: 'Zekko', gearKind: 0, gearId: 1002, price: 9800, skills: [110, 4, 109], previewItem: 'splatoon-2-shoes-0-1002-1-0' }
];

// Builds 6 deterministic 2-hour rotating Annie's Gear Shop drops for the given UTC timestamp.
export function buildAnnieShop(nowMs = Date.now()): S2AnnieOffer[] {
	const twoHours = 2 * 3600 * 1000;
	const slotIndex = Math.floor(nowMs / twoHours);
	const out: S2AnnieOffer[] = [];
	const used = new Set<number>();
	for (let i = 0; i < 6; i++) {
		const windowIdx = slotIndex - i;
		const endsAt = new Date((windowIdx + 6) * twoHours).toISOString();
		// Deterministic hash mixing windowIdx into a unique catalog index
		let h = Math.imul(windowIdx ^ 0x5bd1e995, 0x27d4eb2d) >>> 0;
		let pick = h % ANNIE_CATALOG.length;
		while (used.has(pick)) {
			pick = (pick + 1) % ANNIE_CATALOG.length;
		}
		used.add(pick);
		const item = ANNIE_CATALOG[pick]!;
		h = Math.imul(h ^ (pick + 17), 0x165667b1) >>> 0;
		const skill = item.skills[h % item.skills.length] ?? item.skills[0]!;
		out.push({
			offer_id: `${windowIdx}-${item.id}`,
			name: item.name,
			brand: item.brand,
			gear_kind: item.gearKind,
			gear_id: item.gearId,
			main_skill: skill,
			price: item.price,
			ends_at: endsAt,
			preview_url: `${REWARDS_PREVIEW_BASE}/${item.previewItem}/preview`
		});
	}
	return out;
}
