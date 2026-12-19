export default cachedEventHandler(async (): Promise<S3LeaderboardsResponse> => fetchS3Leaderboards(), {
	maxAge: 30,
	swr: false
});
