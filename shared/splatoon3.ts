/* eslint-disable no-restricted-imports -- imported by standalone Node tests without Nuxt aliases */
import type { S2ModeKey } from './types/splatoon2';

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
