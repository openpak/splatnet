/* eslint-disable no-restricted-imports -- imported by standalone Node tests without Nuxt aliases */
import type { S2ModeKey } from './types/splatoon2';
import type { S3GesoTownOffer } from './types/splatoon3';

const S3_RULE_MAP: Readonly<Record<string, S2ModeKey>> = {
	turf_war: 'cPnt',
	splat_zones: 'cVar',
	tower_control: 'cVlf',
	rainmaker: 'cVgl',
	clam_blitz: 'cVcl'
};

export function s3RuleKeyFromName(ruleName: string): S2ModeKey {
	return S3_RULE_MAP[ruleName] ?? 'cPnt';
}

export function s3BossKey(boss: string): string {
	switch (boss) {
		case 'SakelienGiant':
			return 'cohozuna';
		case 'SakeRope':
			return 'horrorboros';
		case 'SakeJaw':
			return 'megalodontia';
		case 'Triple':
			return 'triumvirate';
		default:
			return 'random';
	}
}

export function s3WeaponLabel(id: number): string {
	if (id === -1) {
		return '?';
	}
	if (id === -2) {
		return '??';
	}
	return `#${id}`;
}

export function isS3WindowActive(startIso: string, endIso: string, nowMs = Date.now()): boolean {
	const start = Date.parse(startIso);
	const end = Date.parse(endIso);
	return Number.isFinite(start) && Number.isFinite(end) && start <= nowMs && nowMs < end;
}

export function s3ChartTitle(chartKey: string): string {
	const cleaned = chartKey
		.replace(/^categories\//, '')
		.replace(/^counters\//, '')
		.replace(/\/seasons\//, ' · ');
	return cleaned || chartKey;
}

export type S3ParsedGameRef = {
	gearKind: number; // 0=Head, 1=Clothes, 2=Shoes
	gearId: number;
	mainSkill: number;
	price: number;
};

// Parses "<gear_kind>:<gear_id>:<main_skill>:<in_game_price>" from OpenPak Rewards game_items.
// Splatoon 3's order parser requires Price > 0 to treat a pending GesoTown order as present.
export function parseS3GameRef(ref: string): S3ParsedGameRef | null {
	const parts = ref.split(':');
	if (parts.length !== 4) {
		return null;
	}
	const nums = parts.map(p => Number(p));
	if (nums.some(n => !Number.isInteger(n) || n < 0)) {
		return null;
	}
	const [gearKind, gearId, mainSkill, price] = nums as [number, number, number, number];
	if (gearKind > 2 || gearId <= 0 || price < 1) {
		return null;
	}
	return { gearKind, gearId, mainSkill, price };
}

export function s3GearKindKey(kind: number): 'head' | 'clothes' | 'shoes' {
	if (kind === 0) {
		return 'head';
	}
	if (kind === 1) {
		return 'clothes';
	}
	return 'shoes';
}

type GesoTownCatalogSeed = {
	id: string;
	name: string;
	brand: string;
	gearKind: number; // 0=Head, 1=Clothes, 2=Shoes
	gearId: number;
	price: number;
	skills: number[];
};

// Verified Splatoon 3 Shop-obtainable gear IDs and MainSkill IDs (0..13, 100..111).
const GESOTOWN_CATALOG: readonly GesoTownCatalogSeed[] = [
	{ id: 'h-urchins-cap', name: 'Urchins Cap', brand: 'Skalop', gearKind: 0, gearId: 1000, price: 2400, skills: [103, 4, 13] },
	{ id: 'h-squid-stitch-cap', name: 'Squid-Stitch Cap', brand: 'Skalop', gearKind: 0, gearId: 1004, price: 9800, skills: [101, 5, 0] },
	{ id: 'h-five-panel-cap', name: 'Five-Panel Cap', brand: 'Zekko', gearKind: 0, gearId: 1007, price: 3600, skills: [4, 13, 101] },
	{ id: 'h-retro-specs', name: 'Retro Specs', brand: 'Splash Mob', gearKind: 0, gearId: 3000, price: 2200, skills: [103, 0, 12] },
	{ id: 'h-18k-aviators', name: '18K Aviators', brand: 'Rockenberg', gearKind: 0, gearId: 3008, price: 14500, skills: [4, 103, 5] },
	{ id: 'h-stealth-goggles', name: 'Stealth Goggles', brand: 'Forge', gearKind: 0, gearId: 7002, price: 11800, skills: [101, 13, 8] },
	{ id: 'c-tri-shred-tee', name: 'Tri-Shred Tee', brand: 'SquidForce', gearKind: 1, gearId: 1062, price: 2100, skills: [104, 4, 13] },
	{ id: 'c-olive-ski-jacket', name: 'Olive Ski Jacket', brand: 'Inkline', gearKind: 1, gearId: 5000, price: 13200, skills: [104, 5, 0] },
	{ id: 'c-black-inky-rider', name: 'Black Inky Rider', brand: 'Rockenberg', gearKind: 1, gearId: 5006, price: 14500, skills: [104, 4, 8] },
	{ id: 'c-white-inky-rider', name: 'White Inky Rider', brand: 'Rockenberg', gearKind: 1, gearId: 5007, price: 15200, skills: [13, 0, 104] },
	{ id: 'c-retro-gamer-jersey', name: 'Retro Gamer Jersey', brand: 'Zink', gearKind: 1, gearId: 5008, price: 10800, skills: [4, 104, 5] },
	{ id: 'c-squid-pattern-waistcoat', name: 'Squid-Pattern Waistcoat', brand: 'Krak-On', gearKind: 1, gearId: 9004, price: 3200, skills: [1, 2, 104] },
	{ id: 's-red-hi-tops', name: 'Red Hi-Tops', brand: 'Krak-On', gearKind: 2, gearId: 2005, price: 3600, skills: [109, 4, 13] },
	{ id: 's-force-reboots', name: 'Force ReBoots', brand: 'Takoroka', gearKind: 2, gearId: 2042, price: 3400, skills: [109, 110, 4] },
	{ id: 's-oyster-clogs', name: 'Oyster Clogs', brand: 'Krak-On', gearKind: 2, gearId: 4000, price: 2400, skills: [109, 3, 12] },
	{ id: 's-blue-moto-boots', name: 'Blue Moto Boots', brand: 'Rockenberg', gearKind: 2, gearId: 6003, price: 12800, skills: [109, 13, 4] },
	{ id: 's-punk-nights', name: 'Punk Nights', brand: 'Rockenberg', gearKind: 2, gearId: 6013, price: 10600, skills: [109, 111, 5] },
	{ id: 's-deepsea-leather-boots', name: 'Deepsea Leather Boots', brand: 'Rockenberg', gearKind: 2, gearId: 6014, price: 14400, skills: [109, 4, 110] }
];

// Builds 6 deterministic 2-hour rotating GesoTown Daily Drops for the given UTC timestamp.
export function buildS3GesoTownShop(nowMs = Date.now()): S3GesoTownOffer[] {
	const twoHours = 2 * 3600 * 1000;
	const slotIndex = Math.floor(nowMs / twoHours);
	const out: S3GesoTownOffer[] = [];
	const used = new Set<number>();
	for (let i = 0; i < 6; i++) {
		const windowIdx = slotIndex - i;
		const endsAt = new Date((windowIdx + 6) * twoHours).toISOString();
		let h = Math.imul(windowIdx ^ 0x6c8e9cf5, 0x27d4eb2d) >>> 0;
		let pick = h % GESOTOWN_CATALOG.length;
		while (used.has(pick)) {
			pick = (pick + 1) % GESOTOWN_CATALOG.length;
		}
		used.add(pick);
		const item = GESOTOWN_CATALOG[pick]!;
		h = Math.imul(h ^ (pick + 29), 0x165667b1) >>> 0;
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
