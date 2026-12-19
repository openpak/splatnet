/* eslint-disable no-restricted-imports -- standalone Node tests run without Nuxt aliases */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
	buildS3GesoTownShop,
	isS3WindowActive,
	parseS3GameRef,
	s3BossKey,
	s3ChartTitle,
	s3GearKindKey,
	s3RuleKeyFromName,
	s3WeaponLabel
} from '../shared/splatoon3.ts';

describe('splatoon3 helpers', () => {
	it('maps rule names to i18n mode keys', () => {
		assert.equal(s3RuleKeyFromName('turf_war'), 'cPnt');
		assert.equal(s3RuleKeyFromName('splat_zones'), 'cVar');
		assert.equal(s3RuleKeyFromName('tower_control'), 'cVlf');
		assert.equal(s3RuleKeyFromName('rainmaker'), 'cVgl');
		assert.equal(s3RuleKeyFromName('clam_blitz'), 'cVcl');
		assert.equal(s3RuleKeyFromName('unknown'), 'cPnt');
	});

	it('maps King Salmonid codenames to translation keys', () => {
		assert.equal(s3BossKey('SakelienGiant'), 'cohozuna');
		assert.equal(s3BossKey('SakeRope'), 'horrorboros');
		assert.equal(s3BossKey('SakeJaw'), 'megalodontia');
		assert.equal(s3BossKey('Triple'), 'triumvirate');
		assert.equal(s3BossKey('Random'), 'random');
	});

	it('formats weapons, chart titles, and active windows', () => {
		assert.equal(s3WeaponLabel(-1), '?');
		assert.equal(s3WeaponLabel(-2), '??');
		assert.equal(s3WeaponLabel(40), '#40');
		assert.equal(s3ChartTitle('categories/BigRun/seasons/br-1'), 'BigRun · br-1');
		assert.equal(s3ChartTitle('counters/BigRun/seasons/br-1'), 'BigRun · br-1');
		const now = Date.parse('2026-12-19T06:30:00Z');
		assert.equal(isS3WindowActive('2026-12-19T06:00:00Z', '2026-12-19T08:00:00Z', now), true);
		assert.equal(isS3WindowActive('2026-12-19T08:00:00Z', '2026-12-19T10:00:00Z', now), false);
	});

	it('parses Splatoon 3 Rewards game_refs and maps gear kinds', () => {
		assert.deepEqual(parseS3GameRef('0:5000:13:1'), { gearKind: 0, gearId: 5000, mainSkill: 13, price: 1 });
		assert.deepEqual(parseS3GameRef('1:5010:104:1'), { gearKind: 1, gearId: 5010, mainSkill: 104, price: 1 });
		assert.deepEqual(parseS3GameRef('2:6006:109:1'), { gearKind: 2, gearId: 6006, mainSkill: 109, price: 1 });
		assert.equal(parseS3GameRef('0:5000:13:0'), null);
		assert.equal(parseS3GameRef('3:5000:13:1'), null);
		assert.equal(parseS3GameRef('bad'), null);
		assert.equal(s3GearKindKey(0), 'head');
		assert.equal(s3GearKindKey(1), 'clothes');
		assert.equal(s3GearKindKey(2), 'shoes');
	});

	it('builds six deterministic rotating GesoTown offers', () => {
		const t = Date.parse('2026-12-19T08:15:00Z');
		const a = buildS3GesoTownShop(t);
		const b = buildS3GesoTownShop(t);
		assert.equal(a.length, 6);
		assert.deepEqual(a, b);
		const ids = new Set(a.map(o => o.offer_id));
		assert.equal(ids.size, 6);
		for (const offer of a) {
			assert.ok(offer.gear_kind >= 0 && offer.gear_kind <= 2);
			assert.ok(offer.gear_id > 0);
			assert.ok(offer.price > 0);
		}
	});
});
