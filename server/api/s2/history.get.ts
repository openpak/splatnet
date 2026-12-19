import { setResponseHeader } from 'h3';

export default defineEventHandler(async (event): Promise<S2HistoryResponse> => {
	setResponseHeader(event, 'cache-control', 'no-store');
	const session = currentSession(event);
	const switchPid = session?.switchPid ?? null;
	if (!session || !switchPid) {
		return {
			signedIn: Boolean(session),
			switchLinked: Boolean(switchPid),
			available: false,
			entries: []
		};
	}
	const entries = await fetchS2PlayLogs(switchPid);
	return {
		signedIn: true,
		switchLinked: true,
		available: entries !== null,
		entries: entries ?? []
	};
});
