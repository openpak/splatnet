export default cachedEventHandler(async (): Promise<S3FestsResponse> => fetchS3Fests(), {
	maxAge: 30,
	swr: false
});
