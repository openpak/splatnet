export default cachedEventHandler(async () => {
	const settings = await fetchSettings();
	if (!settings) {
		throw createError({ statusCode: 503 });
	}
	return settings;
}, { maxAge: 15, swr: false, getKey: () => 'rotation' });
