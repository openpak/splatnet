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
