import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import * as xml2js from 'xml2js';
import { decryptWiiU } from '@pretendonetwork/boss-crypto';
import { BYAML } from '@pretendonetwork/nintendo-files';
import { upcoming } from '~~/shared/rotation';
import type { BossFile } from '~~/shared/types/boss';
const config = useRuntimeConfig();

const { boss, maxResponse, fileCacheDir } = config;
const { aes_key, hmac_key, domain, app_id, internal_url } = boss;

// BOSS picks its service by Host header (npts, npdi, ...), and the public names of those hosts are
// only resolvable by consoles. With an internal URL set, connect there and keep the public Host.
function bossGet(rawUrl: string): Promise<{ status: number; body: Buffer }> {
	const url = new URL(rawUrl);
	const target = internal_url ? new URL(internal_url) : url;
	const client = target.protocol === 'https:' ? https : http;

	return new Promise((resolve, reject) => {
		const req = client.request({
			protocol: target.protocol,
			hostname: target.hostname,
			port: target.port || undefined,
			path: url.pathname + url.search,
			headers: { Host: url.host },
			timeout: 15000
		}, (res) => {
			const chunks: Buffer[] = [];
			res.on('data', chunk => chunks.push(chunk));
			res.on('end', () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks) }));
		});
		req.on('timeout', () => req.destroy(new Error('BOSS request timed out')));
		req.on('error', reject);
		req.end();
	});
}

async function getFilesFromTask(taskId: string, filename: string | null = null): Promise<[BossFile] | BossFile | null> {
	const url = `${domain}/p01/tasksheet/1/${app_id}/${taskId}?c=US&l=en`;

	const tasksheet = await bossGet(url).catch((e) => {
		logger.error('Failed to fetch tasksheet ' + e);
		return null;
	});
	if (!tasksheet || tasksheet.status != 200) {
		throw createError({ statusCode: 503 });
	}

	const text = tasksheet.body.toString('utf-8');
	const xml: TaskSheet = await xml2js.parseStringPromise(text, { explicitArray: false });

	if (!xml) {
		return null;
	}

	const task = xml.TaskSheet;
	if (task.TaskId != taskId || task.ServiceStatus != 'open') {
		return null;
	}

	const files = task.Files?.File;
	if (filename && Array.isArray(files)) {
		for (const file of files) {
			if (file.Filename == filename) {
				return file;
			}
		}
		return null;
	}

	return task.Files.File;
}

async function getFileFromTask(taskId: string, filename: string): Promise<BossFile | null> {
	const files = await getFilesFromTask(taskId, filename);

	if (!files || Array.isArray(files)) {
		return null;
	}

	if (files.Filename != filename) {
		return null;
	}

	return files;
}

async function decryptBossFile(file: BossFile | null): Promise<Buffer<ArrayBufferLike> | null> {
	if (!file) {
		return null;
	}

	try {
		const response = await bossGet(file.Url);
		if (response.status != 200) {
			return null;
		}
		const buffer = response.body;
		const { content } = decryptWiiU(buffer, aes_key, hmac_key);

		fs.writeFileSync(`${fileCacheDir}/${file.Filename}`, content);
		return content;
	} catch (e) {
		logger.error('Failed to decrypt ' + e);
		return null;
	}
}

// The BYAML parser spits out this gross nested { value: xyz } struct that's a nightmare to parse through.
// Turn this into something sensible to actually use within the application
function getSensibleJSON(byaml: any): any {
	const json: Record<string, any> = {};
	const obj = byaml.value;
	// If it's anything other than a base object return it
	if (typeof obj != 'object') {
		return obj;
	}
	// Hydrate array
	if (Array.isArray(obj)) {
		const array = [];
		for (const el of obj) {
			array.push(getSensibleJSON(el));
		}
		return array;
	}
	// Otherwise iterate over keys
	for (const key in obj) {
		json[key] = getSensibleJSON(obj[key]);
	}
	return json;
}

async function fetchRotationFile(): Promise<globalThis.Settings | null> {
	const cacheFile = `${fileCacheDir}/VSSetting.json`;
	if (fs.existsSync(cacheFile)) {
		const fileContents = fs.readFileSync(cacheFile, { encoding: 'utf-8' });
		let json;
		try {
			json = JSON.parse(fileContents);
		} catch {
			logger.warn('Invalid rotation cache, fetching a fresh schedule');
		}
		if (json?.Phases?.length && new Date(json.FetchedAt) > new Date(Date.now() - 60 * 60 * 1000)) {
			logger.info('Using cached file');
			return json;
		}
	}
	const file = await getFileFromTask('schdat2', 'VSSetting.byaml');
	if (!file) {
		return null;
	}

	const contents = await decryptBossFile(file);
	if (!contents) {
		return null;
	}
	const byaml = BYAML.fromBuffer(contents);
	const settings = byaml.toJSON();

	const json = getSensibleJSON(settings);
	json.FetchedAt = Date.now();

	const currentDate = new Date(json.ByamlInfo.BaseByamlStartTime);
	for (let i = 0; i < json.Phases.length; i++) {
		const timeOffset = json.Phases[i].Time;

		json.Phases[i].Date = currentDate.toString();
		currentDate.setTime(currentDate.getTime() + timeOffset * 3600000);
	}

	logger.info('Caching file');
	const pending = `${cacheFile}.${process.pid}`;
	fs.writeFileSync(pending, JSON.stringify(json), 'utf-8');
	fs.renameSync(pending, cacheFile);
	return json;
}

export async function fetchSettings(): Promise<Settings | null> {
	const json = await fetchRotationFile();

	if (!json) {
		return null;
	}

	json.Phases = upcoming(json.Phases, Date.now(), Number(maxResponse));
	return json;
}

export async function fetchFestival(): Promise<SplatfestView['schedule']> {
	const file = await getFileFromTask('optdat2', 'Festival.byaml');
	if (!file) {
		return null;
	}
	const contents = await decryptBossFile(file);
	if (!contents) {
		throw new Error('Festival unavailable');
	}
	const fest = getSensibleJSON(BYAML.fromBuffer(contents).toJSON());
	const { Announce, Start, End, Result } = fest.Time;
	if (Date.parse(Announce) > Date.now() || Date.parse(Result) + 7 * 86400000 < Date.now()) {
		return null;
	}
	return {
		id: Number(fest.FestivalId), start: String(Start), end: String(End), result: String(Result),
		stages: fest.Stages.map((s: Stage) => s.MapID) as number[],
		teams: fest.Teams.map((team: { ShortName: { USen: string } }) => team.ShortName.USen) as string[]
	};
}
