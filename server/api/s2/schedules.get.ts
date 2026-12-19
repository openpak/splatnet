export default cachedEventHandler(async (): Promise<S2SchedulesResponse> => fetchS2Schedules(), {
	maxAge: 60,
	swr: false
});
