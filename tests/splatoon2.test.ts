/* eslint-disable no-restricted-imports -- standalone Node tests run without Nuxt aliases */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
	buildAnnieShop,
	filterS2LeagueBoards,
	formatS2Power,
	isS2WindowActive,
	parseS2GameRef,
	s2GearKindKey,
	s2LeagueMode,
	s2RuleKeyFromCode,
	s2WeaponLabel
} from '../shared/splatoon2.ts';

describe('splatoon2 helpers', () => {
	it('formats tenths power values cleanly', () => {
		assert.equal(formatS2Power(21405), '2140.5');
		assert.equal(formatS2Power(18500), '1850.0');
		assert.equal(formatS2Power(0), '0.0');
	});

	it('maps X Power rule codes to i18n mode keys', () => {
		assert.equal(s2RuleKeyFromCode(0), 'cVar');
		assert.equal(s2RuleKeyFromCode(1), 'cVlf');
		assert.equal(s2RuleKeyFromCode(2), 'cVgl');
		assert.equal(s2RuleKeyFromCode(3), 'cVcl');
		assert.equal(s2RuleKeyFromCode(99), 'cVar');
	});

	it('classifies Pair and Team League Battle modes', () => {
		assert.equal(s2LeagueMode(0, '26121906P'), 'pair');
		assert.equal(s2LeagueMode(1, '26121906T'), 'team');
		assert.equal(s2LeagueMode(0, '26121906T'), 'team');
	});

	it('filters League Battle boards by mode', () => {
		const boards = [
			{
				league_id: '26121906P',
				teams: [
					{ tag_id: 1, league_type: 0, rank: 1, point: 21000, best_point: 21400, members: 2, players: ['Pearl', 'Marina'] }
				]
			},
			{
				league_id: '26121906T',
				teams: [
					{ tag_id: 2, league_type: 1, rank: 1, point: 22500, best_point: 23000, members: 4 }
				]
			}
		];
		assert.equal(filterS2LeagueBoards(boards, 'all').length, 2);
		assert.equal(filterS2LeagueBoards(boards, 'pair').length, 1);
		assert.equal(filterS2LeagueBoards(boards, 'pair')[0]?.league_id, '26121906P');
		assert.equal(filterS2LeagueBoards(boards, 'team').length, 1);
		assert.equal(filterS2LeagueBoards(boards, 'team')[0]?.league_id, '26121906T');
	});

	it('checks active time windows accurately', () => {
		const now = Date.parse('2026-12-19T06:30:00Z');
		assert.equal(isS2WindowActive('2026-12-19T06:00:00Z', '2026-12-19T08:00:00Z', now), true);
		assert.equal(isS2WindowActive('2026-12-19T08:00:00Z', '2026-12-19T10:00:00Z', now), false);
	});

	it('formats random and numbered weapons', () => {
		assert.equal(s2WeaponLabel(-1), '?');
		assert.equal(s2WeaponLabel(-2), '??');
		assert.equal(s2WeaponLabel(40), '#40');
	});

	it('parses valid Rewards game_ref tuples and rejects bad ones', () => {
		assert.deepEqual(parseS2GameRef('2:3000:201:0'), { gearKind: 2, gearId: 3000, mainSkill: 201, price: 0 });
		assert.equal(parseS2GameRef('3:3000:201:0'), null);
		assert.equal(parseS2GameRef('2:3000'), null);
		assert.equal(s2GearKindKey(0), 'shoes');
		assert.equal(s2GearKindKey(1), 'clothes');
		assert.equal(s2GearKindKey(2), 'head');
	});

	it('builds 6 deterministic unique Annie Gear Shop offers per window', () => {
		const t = Date.parse('2026-12-19T06:30:00Z');
		const a = buildAnnieShop(t);
		const b = buildAnnieShop(t);
		assert.equal(a.length, 6);
		assert.deepEqual(a, b);
		assert.equal(new Set(a.map(o => `${o.gear_kind}:${o.gear_id}`)).size, 6);
	});
});
