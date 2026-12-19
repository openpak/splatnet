export default cachedEventHandler(async (): Promise<S2SplatfestResponse> => fetchS2Splatfests(), {
	maxAge: 30,
	swr: false
});
