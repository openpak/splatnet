import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
	s1StageImage,
	s2CoopStageImage,
	s2StageImage,
	s3CoopStageImage,
	s3StageImage
} from '../shared/stageArt.ts';

const root = path.resolve(import.meta.dirname, '..');
const en = JSON.parse(fs.readFileSync(path.join(root, 'locales/en_US.json'), 'utf8')) as Record<string, Record<string, string>>;

function assertStageAsset(url: string, label: string): void {
	assert.match(url, /^\/images\/stages\/[a-z0-9-]+\.webp$/, `unexpected URL for ${label}: ${url}`);
	const file = path.join(root, 'public', url);
	assert.ok(fs.existsSync(file), `missing stage artwork file for ${label}: ${file}`);
	assert.ok(fs.statSync(file).size > 5000, `stage artwork too small for ${label}: ${file}`);
}

test('every Splatoon 1, 2, and 3 VS and Salmon Run stage maps to an existing WebP cover', () => {
	for (const [id, name] of Object.entries(en.stages ?? {})) {
		if (!/^\d+$/.test(id)) {
			continue;
		}
		assertStageAsset(s1StageImage(Number(id)), `S1 ${id} (${name})`);
	}
	for (const [id, name] of Object.entries(en.s2_stages ?? {})) {
		assertStageAsset(s2StageImage(Number(id)), `S2 ${id} (${name})`);
	}
	for (const [id, name] of Object.entries(en.s2_coop_stages ?? {})) {
		assertStageAsset(s2CoopStageImage(Number(id)), `S2 Coop ${id} (${name})`);
	}
	for (const [id, name] of Object.entries(en.s3_stages ?? {})) {
		assertStageAsset(s3StageImage(Number(id)), `S3 ${id} (${name})`);
	}
	for (const [id, name] of Object.entries(en.s3_coop_stages ?? {})) {
		assertStageAsset(s3CoopStageImage(Number(id)), `S3 Coop ${id} (${name})`);
	}
});
