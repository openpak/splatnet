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
};

const ANNIE_CATALOG: readonly AnnieCatalogSeed[] = [
	{ id: 'h-white-headband', name: 'White Headband', brand: 'SquidForce', gearKind: 2, gearId: 1000, price: 2400, skills: [4, 201, 103] },
	{ id: 'h-urchins-cap', name: 'Urchins Cap', brand: 'Skalop', gearKind: 2, gearId: 2000, price: 4800, skills: [0, 5, 101] },
	{ id: 'h-lightweight-cap', name: 'Lightweight Cap', brand: 'Inkline', gearKind: 2, gearId: 2001, price: 3200, skills: [3, 4, 200] },
	{ id: 'h-squidvader-cap', name: 'Squidvader Cap', brand: 'Skalop', gearKind: 2, gearId: 2004, price: 4500, skills: [201, 2, 103] },
	{ id: 'h-sporty-bobble', name: 'Sporty Bobble Hat', brand: 'Skalop', gearKind: 2, gearId: 5000, price: 5400, skills: [101, 4, 1] },
	{ id: 'h-visor-skate', name: 'Visor Skate Helmet', brand: 'Skalop', gearKind: 2, gearId: 6000, price: 6800, skills: [103, 5, 200] },
	{ id: 'c-basic-tee', name: 'Basic Tee', brand: 'SquidForce', gearKind: 1, gearId: 1000, price: 2200, skills: [105, 4, 201] },
	{ id: 'c-sunny-day-tee', name: 'Sunny-Day Tee', brand: 'Krak-On', gearKind: 1, gearId: 2000, price: 3100, skills: [0, 3, 105] },
	{ id: 'c-rainy-day-tee', name: 'Rainy-Day Tee', brand: 'Krak-On', gearKind: 1, gearId: 2001, price: 3100, skills: [1, 2, 200] },
	{ id: 'c-striped-rugby', name: 'Striped Rugby', brand: 'Takoroka', gearKind: 1, gearId: 3000, price: 5200, skills: [4, 201, 105] },
	{ id: 'c-layered-ls', name: 'Layered LS', brand: 'SquidForce', gearKind: 1, gearId: 5000, price: 4600, skills: [5, 0, 105] },
	{ id: 'c-neg-longcuff', name: 'Negative Longcuff Sweater', brand: 'Toni Kensa', gearKind: 1, gearId: 7000, price: 11800, skills: [201, 4, 105] },
	{ id: 's-cream-basics', name: 'Cream Basics', brand: 'Krak-On', gearKind: 0, gearId: 1000, price: 2500, skills: [110, 4, 3] },
	{ id: 's-blue-lotops', name: 'Blue Lo-Tops', brand: 'Zekko', gearKind: 0, gearId: 2000, price: 4200, skills: [110, 201, 0] },
	{ id: 's-hunter-hitops', name: 'Hunter Hi-Tops', brand: 'Krak-On', gearKind: 0, gearId: 4000, price: 5600, skills: [4, 110, 109] },
	{ id: 's-trail-boots', name: 'Trail Boots', brand: 'Inkline', gearKind: 0, gearId: 5000, price: 8200, skills: [110, 200, 1] },
	{ id: 's-pro-trail-boots', name: 'Pro Trail Boots', brand: 'Inkline', gearKind: 0, gearId: 6000, price: 12400, skills: [201, 110, 5] },
	{ id: 's-punk-whites', name: 'Punk Whites', brand: 'Rockenberg', gearKind: 0, gearId: 7000, price: 10800, skills: [4, 3, 110] }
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
			ends_at: endsAt
		});
	}
	return out;
}
