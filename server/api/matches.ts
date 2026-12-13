export default cachedEventHandler(async () => {
	try {
		const matches = await fetchMatches();
		const names = await fetchPNIDs(matches.flatMap(m => m.participants));
		return matches.map(({ id, game_mode, participants, capacity }) => ({
			id, game_mode, capacity,
			participants: participants.map(pid => names[pid]?.username || names[pid]?.mii?.name || null)
		}));
	} catch (error) {
		logger.error(error, 'Gatherings unavailable');
		throw createError({ statusCode: 503 });
	}
}, { maxAge: 15, swr: false, getKey: () => 'open' });
