export default cachedEventHandler(async (): Promise<S2XPowerResponse> => fetchS2XPowers(), {
	maxAge: 30,
	swr: false
});
