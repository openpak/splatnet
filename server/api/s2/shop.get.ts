import { setResponseHeader } from 'h3';
import { buildAnnieShop } from '~~/shared/splatoon2';

export default defineEventHandler(async (event): Promise<S2ShopResponse> => {
	setResponseHeader(event, 'cache-control', 'no-store');
	const session = currentSession(event);
	const switchPid = session?.switchPid ?? null;

	const [anemo, rewards] = await Promise.all([
		switchPid ? fetchS2Anemo(switchPid) : Promise.resolve(null),
		fetchS2RewardsShop(session?.account ?? '')
	]);

	return {
		signedIn: Boolean(session),
		switchLinked: Boolean(switchPid),
		nexAvailable: switchPid ? anemo !== null : Boolean(useRuntimeConfig().s2NexURL),
		rewardsAvailable: rewards.available,
		balance: rewards.balance,
		anemo,
		annie: buildAnnieShop(),
		rewardsItems: rewards.items
	};
});
