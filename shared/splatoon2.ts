/* eslint-disable no-restricted-imports -- imported by standalone Node tests without Nuxt aliases */
import type { S2LeagueBoard, S2ModeKey } from './types/splatoon2';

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
