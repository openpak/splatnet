import { parseS2GameRef } from '~~/shared/splatoon2';

// Splatoon 2 companion data clients:
// - s2NexURL  (switch-nex splatoon-2 health listener, e.g. http://host.containers.internal:22322)
// - s2BcatURL (bcatserve internal HTTP listener, e.g. http://openpak-bcat:20044)
// Unset or unreachable means "unavailable" for that panel, never an error for the rest of OpenSplat.

async function s2FetchJSON<T>(baseURL: string, path: string, label: string): Promise<T | null> {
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

type RawS2Schedules = {
	generated_at?: string;
	vs?: S2VSPhase[];
	coop?: S2CoopShift[];
	festival?: S2FestivalSchedule | null;
};

type RawS2Leagues = {
	leagues?: S2LeagueBoard[];
};

type RawS2XPowers = {
	xpowers?: S2XPowerBoard[];
};

type RawS2Fests = {
	fests?: S2FestTally[];
};

export async function fetchS2Schedules(): Promise<S2SchedulesResponse> {
	const { s2BcatURL } = useRuntimeConfig();
	const raw = await s2FetchJSON<RawS2Schedules>(s2BcatURL, '/api/v1/s2/schedules.json', 'Splatoon 2 BCAT schedules');
	if (!raw) {
		return { available: false, generatedAt: null, vs: [], coop: [], festival: null };
	}
	return {
		available: true,
		generatedAt: raw.generated_at ?? null,
		vs: Array.isArray(raw.vs) ? raw.vs : [],
		coop: Array.isArray(raw.coop) ? raw.coop : [],
		festival: raw.festival ?? null
	};
}

export async function fetchS2Leagues(): Promise<S2LeagueResponse> {
	const { s2NexURL } = useRuntimeConfig();
	const raw = await s2FetchJSON<RawS2Leagues>(s2NexURL, '/api/v1/league.json', 'Splatoon 2 League API');
	if (!raw) {
		return { available: false, leagues: [] };
	}
	return {
		available: true,
		leagues: Array.isArray(raw.leagues) ? raw.leagues : []
	};
}

export async function fetchS2XPowers(): Promise<S2XPowerResponse> {
	const { s2NexURL } = useRuntimeConfig();
	const raw = await s2FetchJSON<RawS2XPowers>(s2NexURL, '/api/v1/xpower.json', 'Splatoon 2 X Power API');
	if (!raw) {
		return { available: false, xpowers: [] };
	}
	return {
		available: true,
		xpowers: Array.isArray(raw.xpowers) ? raw.xpowers : []
	};
}

export async function fetchS2Splatfests(): Promise<S2SplatfestResponse> {
	const { s2NexURL } = useRuntimeConfig();
	const [rawFests, schedules] = await Promise.all([
		s2FetchJSON<RawS2Fests>(s2NexURL, '/api/v1/fests.json', 'Splatoon 2 Splatfest API'),
		fetchS2Schedules()
	]);
	return {
		nexAvailable: rawFests !== null,
		scheduleAvailable: schedules.available,
		schedule: schedules.festival,
		fests: Array.isArray(rawFests?.fests) ? rawFests.fests : []
	};
}

function s2NexBase(): string {
	const { s2NexURL } = useRuntimeConfig();
	return s2NexURL.trim().replace(/\/+$/, '');
}

function s2InternalKey(): string {
	return (process.env.PN_SPLATOON_WEBSITE_S2_INTERNAL_KEY || process.env.NX_INTERNAL_KEY || '').trim();
}

function s2RewardsBase(): string {
	const { rewardsURL } = useRuntimeConfig();
	const raw = rewardsURL || process.env.REWARDS_EVENTS_URL || '';
	return raw.trim().replace(/\/+$/, '');
}

function s2RewardsKey(): string {
	return (process.env.PN_SPLATOON_WEBSITE_REWARDS_EVENTS_KEY || process.env.REWARDS_EVENTS_KEY || '').trim();
}

export async function fetchS2Anemo(pid: string): Promise<S2AnemoStatus | null> {
	const base = s2NexBase();
	const key = s2InternalKey();
	if (!base || !key || !/^[1-9][0-9]*$/.test(pid)) {
		return null;
	}
	try {
		const res = await fetch(`${base}/internal/v1/s2/anemo/${pid}`, {
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return null;
		}
		return (await res.json()) as S2AnemoStatus;
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 2 Anemo status fetch failed');
		return null;
	}
}

export async function putS2Anemo(pid: string, order: S2AnemoOrder): Promise<S2AnemoStatus | null> {
	const base = s2NexBase();
	const key = s2InternalKey();
	if (!base || !key || !/^[1-9][0-9]*$/.test(pid)) {
		return null;
	}
	try {
		const res = await fetch(`${base}/internal/v1/s2/anemo/${pid}`, {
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
		return (await res.json()) as S2AnemoStatus;
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 2 Anemo order put failed');
		return null;
	}
}

export async function deleteS2Anemo(
	pid: string,
	opts?: { index?: number; scope?: 'queue' | 'all' }
): Promise<S2AnemoStatus | null> {
	const base = s2NexBase();
	const key = s2InternalKey();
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
		const res = await fetch(`${base}/internal/v1/s2/anemo/${pid}${suffix}`, {
			method: 'DELETE',
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return null;
		}
		return (await res.json()) as S2AnemoStatus;
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 2 Anemo order cancel failed');
		return null;
	}
}

export async function fetchS2PlayLogs(pid: string): Promise<S2PlayLogEntry[] | null> {
	const base = s2NexBase();
	const key = s2InternalKey();
	if (!base || !key || !/^[1-9][0-9]*$/.test(pid)) {
		return null;
	}
	try {
		const res = await fetch(`${base}/internal/v1/s2/playlogs/${pid}`, {
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return null;
		}
		const body = (await res.json()) as { entries?: S2PlayLogEntry[] };
		return Array.isArray(body.entries) ? body.entries : [];
	} catch (e) {
		logger.warn({ err: String(e) }, 'Splatoon 2 PlayLog history fetch failed');
		return null;
	}
}

type RawRewardsShop = {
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

type RawRewardsCatalog = {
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

const REWARDS_PUBLIC_PREVIEW_BASE = 'https://rewards.openpak.org/v1/items';

export async function fetchS2RewardsShop(account: string): Promise<{ available: boolean; balance: number; items: S2RewardsGearItem[] }> {
	const base = s2RewardsBase();
	if (!base) {
		return { available: false, balance: 0, items: [] };
	}
	if (!account) {
		try {
			const res = await fetch(`${base}/v1/catalog?kind=game_cosmetic`, { signal: AbortSignal.timeout(5000) });
			if (!res.ok) {
				return { available: false, balance: 0, items: [] };
			}
			const raw = (await res.json()) as RawRewardsCatalog;
			const items: S2RewardsGearItem[] = [];
			for (const it of raw.items ?? []) {
				if (it.game?.game_id !== 'splatoon-2' || !it.game.deliverable || typeof it.price !== 'number' || !it.game.game_ref) {
					continue;
				}
				const parsed = parseS2GameRef(it.game.game_ref);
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
					...(it.has_preview ? { preview_url: `${REWARDS_PUBLIC_PREVIEW_BASE}/${encodeURIComponent(it.id)}/preview` } : {})
				});
			}
			return { available: true, balance: 0, items };
		} catch (e) {
			logger.warn({ err: String(e) }, 'OpenPak Rewards Splatoon 2 public catalog fetch failed');
			return { available: false, balance: 0, items: [] };
		}
	}
	const key = s2RewardsKey();
	if (!key) {
		return { available: false, balance: 0, items: [] };
	}
	const q = new URLSearchParams({ game: 'splatoon-2', account });
	try {
		const res = await fetch(`${base}/internal/v1/adapter/shop?${q.toString()}`, {
			headers: { 'X-Internal-Key': key },
			signal: AbortSignal.timeout(5000)
		});
		if (!res.ok) {
			return { available: false, balance: 0, items: [] };
		}
		const raw = (await res.json()) as RawRewardsShop;
		const items: S2RewardsGearItem[] = [];
		for (const it of raw.items ?? []) {
			const parsed = parseS2GameRef(it.game_ref);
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
				...(it.art !== false ? { preview_url: `${REWARDS_PUBLIC_PREVIEW_BASE}/${encodeURIComponent(it.item)}/preview` } : {})
			});
		}
		return {
			available: true,
			balance: typeof raw.balance === 'number' ? raw.balance : 0,
			items
		};
	} catch (e) {
		logger.warn({ err: String(e) }, 'OpenPak Rewards Splatoon 2 shop fetch failed');
		return { available: false, balance: 0, items: [] };
	}
}

export type RewardsRedeemOutcome = { ok: true; balance: number } | { ok: false; status: number; code: string; message: string; balance?: number };

export async function redeemS2RewardsItem(
	account: string,
	gameRef: string,
	expectedPrice: number,
	transId: string
): Promise<RewardsRedeemOutcome> {
	const base = s2RewardsBase();
	const key = s2RewardsKey();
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
				game: 'splatoon-2',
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
		logger.warn({ err: String(e) }, 'OpenPak Rewards redeem failed');
		return { ok: false, status: 502, code: 'unavailable', message: 'Rewards service unavailable' };
	}
}
