// Stage cover artwork lookup for Splatoon 1, Splatoon 2, and Splatoon 3 (VS + Salmon Run).
// Every stage slug resolves to a bespoke 800x500 WebP illustration under /images/stages/.

export const S1_STAGE_SLUGS: Record<number, string> = {
	0: 'urchin-underpass',
	1: 'walleye-warehouse',
	2: 'saltspray-rig',
	3: 'arowana-mall',
	4: 'blackbelly-skatepark',
	5: 'camp-triggerfish',
	6: 'port-mackerel',
	7: 'kelp-dome',
	8: 'moray-towers',
	9: 'bluefin-depot',
	10: 'hammerhead-bridge',
	11: 'flounder-heights',
	12: 'museum-dalfonsino',
	13: 'ancho-v-games',
	14: 'piranha-pit',
	15: 'mahi-mahi-resort'
};

export const S2_STAGE_SLUGS: Record<number, string> = {
	0: 'the-reef',
	1: 'musselforge-fitness',
	2: 'starfish-mainstage',
	3: 'sturgeon-shipyard',
	4: 'inkblot-art-academy',
	5: 'humpback-pump-track',
	6: 'manta-maria',
	7: 'port-mackerel',
	8: 'moray-towers',
	9: 'snapper-canal',
	10: 'kelp-dome',
	11: 'blackbelly-skatepark',
	12: 'shellendorf-institute',
	13: 'makomart',
	14: 'walleye-warehouse',
	15: 'arowana-mall',
	16: 'camp-triggerfish',
	17: 'piranha-pit',
	18: 'goby-arena',
	19: 'new-albacore-hotel',
	20: 'wahoo-world',
	21: 'ancho-v-games',
	22: 'skipper-pavilion',
	9999: 'shifty-station'
};

export const S2_COOP_STAGE_SLUGS: Record<number, string> = {
	5000: 'spawning-grounds',
	5001: 'marooners-bay',
	5002: 'lost-outpost',
	5003: 'salmonid-smokeyard',
	5004: 'ruins-of-ark-polaris'
};

export const S3_STAGE_SLUGS: Record<number, string> = {
	1: 'scorch-gorge',
	2: 'eeltail-alley',
	3: 'hagglefish-market',
	4: 'undertow-spillway',
	5: 'umami-ruins',
	6: 'mincemeat-metalworks',
	7: 'brinewater-springs',
	8: 'barnacle-and-dime',
	9: 'flounder-heights',
	10: 'hammerhead-bridge',
	11: 'museum-dalfonsino',
	12: 'mahi-mahi-resort',
	13: 'inkblot-art-academy',
	14: 'sturgeon-shipyard',
	15: 'makomart',
	16: 'wahoo-world',
	17: 'humpback-pump-track',
	18: 'manta-maria',
	19: 'crableg-capital',
	20: 'shipshape-cargo-co',
	21: 'robo-rom-en',
	22: 'bluefin-depot',
	23: 'marlin-airport',
	24: 'lemuria-hub',
	25: 'grand-splatlands-bowl',
	26: 'urchin-underpass'
};

export const S3_COOP_STAGE_SLUGS: Record<number, string> = {
	1: 'spawning-grounds',
	2: 'sockeye-station',
	4: 'salmonid-smokeyard',
	6: 'marooners-bay',
	7: 'gone-fission-hydroplant',
	8: 'jammin-salmon-junction',
	9: 'bonerattle-arena',
	100: 'wahoo-world',
	102: 'inkblot-art-academy',
	103: 'undertow-spillway',
	104: 'umami-ruins',
	105: 'barnacle-and-dime',
	106: 'eeltail-alley',
	107: 'grand-splatlands-bowl'
};

const FALLBACK_STAGE_IMAGE = '/images/stages/urchin-underpass.webp';

function stageUrl(slug: string | undefined): string {
	return slug ? `/images/stages/${slug}.webp` : FALLBACK_STAGE_IMAGE;
}

export function s1StageImage(id: number | string): string {
	const num = typeof id === 'string' ? Number.parseInt(id, 10) : id;
	return stageUrl(Number.isFinite(num) ? S1_STAGE_SLUGS[num] : undefined);
}

export function s2StageImage(id: number): string {
	return stageUrl(S2_STAGE_SLUGS[id]);
}

export function s2CoopStageImage(id: number): string {
	return stageUrl(S2_COOP_STAGE_SLUGS[id]);
}

export function s3StageImage(id: number): string {
	return stageUrl(S3_STAGE_SLUGS[id]);
}

export function s3CoopStageImage(id: number): string {
	return stageUrl(S3_COOP_STAGE_SLUGS[id]);
}
