// Run with `npm test`. Every locale must have exactly en_US's keys and no "(xx_XX)" placeholder values.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
	const out: Record<string, string> = {};
	for (const [key, value] of Object.entries(tree)) {
		if (typeof value === 'string') {
			out[prefix + key] = value;
		} else {
			Object.assign(out, flatten(value, `${prefix}${key}.`));
		}
	}
	return out;
}

function collectVueFiles(dir: string): string[] {
	const files: string[] = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) {
			files.push(...collectVueFiles(full));
		} else if (entry.name.endsWith('.vue')) {
			files.push(full);
		}
	}
	return files;
}

const load = (name: string): Record<string, string> => flatten(JSON.parse(readFileSync(new URL(`../locales/${name}.json`, import.meta.url), 'utf8')) as Tree);
const en = load('en_US');

describe('locales', () => {
	for (const locale of ['es_ES', 'ja_JP']) {
		const strings = load(locale);

		it(`${locale} has the same keys as en_US`, () => {
			assert.deepEqual(Object.keys(en).filter(key => !(key in strings)), [], 'missing keys');
			assert.deepEqual(Object.keys(strings).filter(key => !(key in en)), [], 'extra keys');
		});

		it(`${locale} has no placeholder values`, () => {
			assert.deepEqual(Object.entries(strings).filter(([, value]) => /^\([a-z]{2}_[A-Z]{2}\)/.test(value)).map(([key]) => key), []);
		});
	}

	it('every static $t/t key referenced in app/**/*.vue exists in en_US', () => {
		const appDir = fileURLToPath(new URL('../app', import.meta.url));
		const missing: string[] = [];
		const keyRe = /(?:\$t|\bt)\(\s*'([a-z0-9_]+(?:\.[a-z0-9_]+)*)'/g;
		for (const file of collectVueFiles(appDir)) {
			const src = readFileSync(file, 'utf8');
			for (const match of src.matchAll(keyRe)) {
				const key = match[1];
				if (key && !(key in en)) {
					missing.push(`${key} (${file})`);
				}
			}
		}
		assert.deepEqual(missing, [], 'missing i18n keys referenced in Vue templates');
	});
});
