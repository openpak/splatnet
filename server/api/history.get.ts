export default defineEventHandler(async (event): Promise<Battle[]> => {
	setResponseHeader(event, 'cache-control', 'private, no-store');
	const session = currentSession(event);
	if (!session) {
		throw createError({ statusCode: 401 });
	}
	if (!session.pid) {
		return [];
	}
	const { juddURL } = useRuntimeConfig();
	const key = process.env.JUDD_HISTORY_KEY;
	if (!juddURL || !key) {
		throw createError({ statusCode: 503 });
	}
	try {
		const response = await fetch(`${juddURL}/api/history/${session.pid}`, {
			headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(5000), redirect: 'error'
		});
		if (response.ok) {
			return await response.json() as Battle[];
		}
	} catch {
		logger.warn('Judd history unavailable');
	}
	throw createError({ statusCode: 502 });
});
