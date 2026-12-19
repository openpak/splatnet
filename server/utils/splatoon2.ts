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
