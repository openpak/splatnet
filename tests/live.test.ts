/* eslint-disable no-restricted-imports -- standalone Node tests run without Nuxt aliases */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { upcoming } from '../shared/rotation.ts';
import { teamNames } from '../shared/festival.ts';
import { usage } from '../shared/stats.ts';
import type { Phase } from '../shared/types/settings';
import type { Battle } from '../shared/types/history';

it('expires a phase exactly at the boundary, even across a daylight saving transition', () => {
	const start = Date.parse('2026-03-29T00:00:00Z');
	const phases = [0, 4, 8].map(hours => ({ Date: new Date(start + hours * 3600000).toISOString(), Time: 4 } as Phase));
	assert.equal(upcoming(phases, start + 14400000 - 1, 1)[0]?.Date, phases[0]?.Date);
	assert.equal(upcoming(phases, start + 14400000, 1)[0]?.Date, phases[1]?.Date);
	assert.deepEqual(upcoming(phases, start + 43200000, 12), []);
});

it('groups equipment by ID and counts each reported battle once', () => {
	const results = [
		{ weapon: 101, shoes: 0, won: true, paint: 600 },
		{ weapon: 101, shoes: 1, won: false, paint: 200 }
	] as Battle[];
	assert.deepEqual(usage(results, 'weapon'), [{ id: 101, games: 2, wins: 1, paint: 800 }]);
	assert.equal(usage(results, 'shoes').length, 2);
	assert.deepEqual(usage(results, 'head'), []);
});

it('ignores the neutral ink colour after the two competitors', () => {
	const teams = [{ ShortName: { USen: 'Dawn' } }, { ShortName: { EUen: 'Dusk' } }, { Color: '1,1,1,1' }];
	assert.deepEqual(teamNames(teams), ['Dawn', 'Dusk']);
	assert.throws(() => teamNames([]));
});
