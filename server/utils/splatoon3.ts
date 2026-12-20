import { parseS3GameRef } from '~~/shared/splatoon3';

// Splatoon 3 companion data client:
// - s3NplnURL (openpak-splatoon-3 health/read listener, e.g. http://openpak-splatoon-3:21013)
// Unset or unreachable means "unavailable" for that panel, never an error for the rest of OpenSplat.

async function s3FetchJSON<T>(baseURL: string, path: string, label: string): Promise<T | null> {
	const clean = baseURL.trim().replace(/\/+$/, '');
	if (!clean) {
		return null;
	}
	try {
		const res = await fetch(`${clean}${path}`, { signal: AbortSignal.timeout(5000) });
		if (!res.ok) {
			return null;
		}
		return (await res.json()) as T;
	} catch (e) {
		logger.warn({ err: String(e) }, `${label} request failed`);
		return null;
	}
}

type RawS3Schedule = {
	generated_at?: string;
	set_id?: string;
	vs?: S3VSSlot[];
	coop?: S3CoopShift[];
	challenges?: S3Challenge[];
};

type RawS3Fests = {
	fests?: S3FestView[];
};

type RawS3Leaderboards = {
	charts?: S3LeaderboardChart[];
	global_counters?: S3GlobalCounter[];
};

export async function fetchS3Schedule(): Promise<S3ScheduleResponse> {
	const { s3NplnURL } = useRuntimeConfig();
	const raw = await s3FetchJSON<RawS3Schedule>(s3NplnURL, '/api/v1/schedule.json', 'Splatoon 3 schedule');
	if (!raw) {
		return { available: false, generatedAt: null, setId: null, vs: [], coop: [], challenges: [] };
	}
	return {
		available: true,
		generatedAt: raw.generated_at ?? null,
		setId: raw.set_id ?? null,
		vs: Array.isArray(raw.vs) ? raw.vs : [],
		coop: Array.isArray(raw.coop) ? raw.coop : [],
		challenges: Array.isArray(raw.challenges) ? raw.challenges : []
	};
}

export async function fetchS3Fests(): Promise<S3FestsResponse> {
	const { s3NplnURL } = useRuntimeConfig();
	const raw = await s3FetchJSON<RawS3Fests>(s3NplnURL, '/api/v1/fests.json', 'Splatoon 3 Splatfests');
	if (!raw) {
		return { available: false, fests: [] };
	}
	return {
		available: true,
		fests: Array.isArray(raw.fests) ? raw.fests : []
	};
}

export async function fetchS3Leaderboards(): Promise<S3LeaderboardsResponse> {
	const { s3NplnURL } = useRuntimeConfig();
	const raw = await s3FetchJSON<RawS3Leaderboards>(s3NplnURL, '/api/v1/leaderboards.json', 'Splatoon 3 leaderboards');
	if (!raw) {
		return { available: false, charts: [], globalCounters: [] };
	}
	return {
		available: true,
		charts: Array.isArray(raw.charts) ? raw.charts : [],
		globalCounters: Array.isArray(raw.global_counters) ? raw.global_counters : []
	};
}

function s3NplnBase(): string {
	const { s3NplnURL } = useRuntimeConfig();
	return s3NplnURL.trim().replace(/\/+$/, '');
}

function s3InternalKey(): string {
	return (process.env.PN_SPLATOON_WEBSITE_S3_INTERNAL_KEY || process.env.NX_INTERNAL_KEY || '').trim();
}

function s3RewardsBase(): string {
	const { rewardsURL } = useRuntimeConfig();
	const raw = rewardsURL || process.env.REWARDS_EVENTS_URL || '';
	return raw.trim().replace(/\/+$/, '');
}

function s3RewardsKey(): string {
	return (process.env.PN_SPLATOON_WEBSITE_REWARDS_EVENTS_KEY || process.env.REWARDS_EVENTS_KEY || '').trim();
}

export async function fetchS3GesoTown(pid: string): Promise<S3GesoTownStatus | null> {
	const base = s3NplnBase();
	const key = s3InternalKey();
	if (!base || !key || !/^[1-9][0-9]*$/.test(pid)) {
		return null;
	}
	try {
		const res = await fetch(`${base}/internal/v1/s3/gesotown/${pid}`, {
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return null;
		}
		return (await res.json()) as S3GesoTownStatus;
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 3 GesoTown status fetch failed');
		return null;
	}
}

export async function putS3GesoTown(pid: string, order: S3GesoTownOrder): Promise<S3GesoTownStatus | null> {
	const base = s3NplnBase();
	const key = s3InternalKey();
	if (!base || !key || !/^[1-9][0-9]*$/.test(pid)) {
		return null;
	}
	try {
		const res = await fetch(`${base}/internal/v1/s3/gesotown/${pid}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				'X-Internal-Key': key
			},
			body: JSON.stringify(order),
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return null;
		}
		return (await res.json()) as S3GesoTownStatus;
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 3 GesoTown order put failed');
		return null;
	}
}

export async function deleteS3GesoTown(
	pid: string,
	opts?: { index?: number; scope?: 'queue' | 'all' }
): Promise<S3GesoTownStatus | null> {
	const base = s3NplnBase();
	const key = s3InternalKey();
	if (!base || !key || !/^[1-9][0-9]*$/.test(pid)) {
		return null;
	}
	const q = new URLSearchParams();
	if (typeof opts?.index === 'number' && Number.isInteger(opts.index) && opts.index >= 0) {
		q.set('index', String(opts.index));
	} else if (opts?.scope === 'queue' || opts?.scope === 'all') {
		q.set('scope', opts.scope);
	}
	const suffix = q.size ? `?${q.toString()}` : '';
	try {
		const res = await fetch(`${base}/internal/v1/s3/gesotown/${pid}${suffix}`, {
			method: 'DELETE',
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return null;
		}
		return (await res.json()) as S3GesoTownStatus;
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 3 GesoTown order cancel failed');
		return null;
	}
}

type RawS3RewardsShop = {
	balance?: number;
	items?: {
		item: string;
		art?: boolean;
		game_ref: string;
		slot: string;
		name: string;
		price: number;
		owned?: boolean;
	}[];
};

type RawS3RewardsCatalog = {
	items?: {
		id: string;
		name: string;
		price?: number | null;
		has_preview?: boolean;
		game?: {
			game_id?: string;
			game_ref?: string;
			slot?: string;
			deliverable?: boolean;
		} | null;
	}[];
};

const S3_REWARDS_PUBLIC_PREVIEW_BASE = 'https://rewards.openpak.org/v1/items';

export async function fetchS3RewardsShop(account: string): Promise<{ available: boolean; balance: number; items: S3RewardsGearItem[] }> {
	const base = s3RewardsBase();
	if (!base) {
		return { available: false, balance: 0, items: [] };
	}
	if (!account) {
		try {
			const res = await fetch(`${base}/v1/catalog?kind=game_cosmetic`, { signal: AbortSignal.timeout(5000) });
			if (!res.ok) {
				return { available: false, balance: 0, items: [] };
			}
			const raw = (await res.json()) as RawS3RewardsCatalog;
			const items: S3RewardsGearItem[] = [];
			for (const it of raw.items ?? []) {
				if (it.game?.game_id !== 'splatoon-3' || !it.game.deliverable || typeof it.price !== 'number' || !it.game.game_ref) {
					continue;
				}
				const parsed = parseS3GameRef(it.game.game_ref);
				if (!parsed) {
					continue;
				}
				items.push({
					item: it.id,
					game_ref: it.game.game_ref,
					slot: it.game.slot ?? '',
					name: it.name,
					price: it.price,
					owned: false,
					gear_kind: parsed.gearKind,
					gear_id: parsed.gearId,
					main_skill: parsed.mainSkill,
					...(it.has_preview ? { preview_url: `${S3_REWARDS_PUBLIC_PREVIEW_BASE}/${encodeURIComponent(it.id)}/preview` } : {})
				});
			}
			return { available: true, balance: 0, items };
		} catch (e) {
			logger.warn({ err: String(e) }, 'OpenPak Rewards Splatoon 3 public catalog fetch failed');
			return { available: false, balance: 0, items: [] };
		}
	}
	const key = s3RewardsKey();
	if (!key) {
		return { available: false, balance: 0, items: [] };
	}
	const q = new URLSearchParams({ game: 'splatoon-3', account });
	try {
		const res = await fetch(`${base}/internal/v1/adapter/shop?${q.toString()}`, {
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return { available: false, balance: 0, items: [] };
		}
		const raw = (await res.json()) as RawS3RewardsShop;
		const items: S3RewardsGearItem[] = [];
		for (const it of raw.items ?? []) {
			const parsed = parseS3GameRef(it.game_ref);
			if (!parsed) {
				continue;
			}
			items.push({
				item: it.item,
				game_ref: it.game_ref,
				slot: it.slot,
				name: it.name,
				price: it.price,
				owned: Boolean(it.owned),
				gear_kind: parsed.gearKind,
				gear_id: parsed.gearId,
				main_skill: parsed.mainSkill,
				...(it.art !== false ? { preview_url: `${S3_REWARDS_PUBLIC_PREVIEW_BASE}/${encodeURIComponent(it.item)}/preview` } : {})
			});
		}
		return {
			available: true,
			balance: typeof raw.balance === 'number' ? raw.balance : 0,
			items
		};
	} catch (e) {
		logger.warn({ err: String(e) }, 'OpenPak Rewards Splatoon 3 shop fetch failed');
		return { available: false, balance: 0, items: [] };
	}
}

export async function redeemS3RewardsItem(
	account: string,
	gameRef: string,
	expectedPrice: number,
	transId: string
): Promise<RewardsRedeemOutcome> {
	const base = s3RewardsBase();
	const key = s3RewardsKey();
	if (!base || !key) {
		return { ok: false, status: 503, code: 'unavailable', message: 'Rewards service unavailable' };
	}
	try {
		const res = await fetch(`${base}/internal/v1/adapter/redeem`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-Internal-Key': key
			},
			body: JSON.stringify({
				account,
				game: 'splatoon-3',
				game_ref: gameRef,
				expected_price: expectedPrice,
				trans_id: transId
			}),
			signal: AbortSignal.timeout(5000)
		});
		const body = (await res.json().catch(() => ({}))) as { balance?: number; code?: string; error?: string };
		if (res.ok) {
			return { ok: true, balance: typeof body.balance === 'number' ? body.balance : 0 };
		}
		return {
			ok: false,
			status: res.status,
			code: body.code || 'error',
			message: body.error || 'Could not redeem item',
			balance: body.balance
		};
	} catch (e) {
		logger.warn({ err: String(e) }, 'OpenPak Rewards Splatoon 3 redeem failed');
		return { ok: false, status: 502, code: 'unavailable', message: 'Rewards service unavailable' };
	}
}
