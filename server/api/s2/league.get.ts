export default cachedEventHandler(async (): Promise<S2LeagueResponse> => fetchS2Leagues(), {
	maxAge: 30,
	swr: false
});
