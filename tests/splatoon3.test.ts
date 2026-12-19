/* eslint-disable no-restricted-imports -- standalone Node tests run without Nuxt aliases */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
	isS3WindowActive,
	s3BossKey,
	s3ChartTitle,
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
});
