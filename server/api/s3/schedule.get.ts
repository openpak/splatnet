export default cachedEventHandler(async (): Promise<S3ScheduleResponse> => fetchS3Schedule(), {
	maxAge: 60,
	swr: false
});
