import { setResponseHeader } from 'h3';
import { buildS3GesoTownShop } from '~~/shared/splatoon3';

export default defineEventHandler(async (event): Promise<S3ShopResponse> => {
	setResponseHeader(event, 'cache-control', 'no-store');
	const session = currentSession(event);
	const switchPid = session?.switchPid ?? null;

	const [gesotown, rewards] = await Promise.all([
		switchPid ? fetchS3GesoTown(switchPid) : Promise.resolve(null),
		fetchS3RewardsShop(session?.account ?? '')
	]);

	const previewByGear = new Map<string, string>();
	for (const item of rewards.items) {
		if (item.preview_url) {
			const k = `${item.gear_kind}:${item.gear_id}`;
			if (!previewByGear.has(k)) {
				previewByGear.set(k, item.preview_url);
			}
		}
	}
	const offers = buildS3GesoTownShop().map((o) => {
		const preview_url = previewByGear.get(`${o.gear_kind}:${o.gear_id}`);
		return preview_url ? { ...o, preview_url } : o;
	});

	return {
		signedIn: Boolean(session),
		switchLinked: Boolean(switchPid),
		nplnAvailable: switchPid ? gesotown !== null : Boolean(useRuntimeConfig().s3NplnURL),
		rewardsAvailable: rewards.available,
		balance: rewards.balance,
		gesotown,
		offers,
		rewardsItems: rewards.items
	};
});
