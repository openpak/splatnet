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

	return {
		signedIn: Boolean(session),
		switchLinked: Boolean(switchPid),
		nplnAvailable: switchPid ? gesotown !== null : Boolean(useRuntimeConfig().s3NplnURL),
		rewardsAvailable: rewards.available,
		balance: rewards.balance,
		gesotown,
		offers: buildS3GesoTownShop(),
		rewardsItems: rewards.items
	};
});
