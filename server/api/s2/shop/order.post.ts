import { randomUUID } from 'node:crypto';
import { createError, readBody, setResponseHeader } from 'h3';
import { buildAnnieShop, parseS2GameRef } from '~~/shared/splatoon2';

type OrderBody = {
	source?: 'annie' | 'rewards';
	offer_id?: string;
	game_ref?: string;
};

export default defineEventHandler(async (event) => {
	setResponseHeader(event, 'cache-control', 'no-store');
	const session = currentSession(event);
	if (!session) {
		throw createError({ statusCode: 401, statusMessage: 'Sign in with your OpenPak account first.' });
	}
	if (!session.switchPid) {
		throw createError({ statusCode: 400, statusMessage: 'Link a Nintendo Switch to your OpenPak account to order gear.' });
	}

	const body = (await readBody<OrderBody>(event)) ?? {};
	if (body.source === 'annie') {
		const offer = buildAnnieShop().find(o => o.offer_id === body.offer_id);
		if (!offer) {
			throw createError({ statusCode: 400, statusMessage: 'This Annie gear drop has expired. Refresh to see the current shop.' });
		}
		const anemo = await putS2Anemo(session.switchPid, {
			gear_kind: offer.gear_kind,
			gear_id: offer.gear_id,
			main_skill: offer.main_skill,
			price: offer.price,
			source: 'annie',
			label: offer.name
		});
		if (!anemo) {
			throw createError({ statusCode: 502, statusMessage: 'Could not reach the Splatoon 2 server.' });
		}
		return { ok: true, anemo };
	}

	if (body.source === 'rewards') {
		const ref = typeof body.game_ref === 'string' ? body.game_ref.trim() : '';
		const parsed = parseS2GameRef(ref);
		if (!parsed) {
			throw createError({ statusCode: 400, statusMessage: 'Invalid Rewards gear item.' });
		}
		const shop = await fetchS2RewardsShop(session.account);
		if (!shop.available) {
			throw createError({ statusCode: 503, statusMessage: 'OpenPak Rewards is unavailable right now.' });
		}
		const item = shop.items.find(i => i.game_ref === ref);
		if (!item) {
			throw createError({ statusCode: 404, statusMessage: 'Rewards gear item not found.' });
		}
		let balance = shop.balance;
		if (!item.owned) {
			const res = await redeemS2RewardsItem(session.account, item.game_ref, item.price, `s2-${randomUUID()}`);
			if (!res.ok) {
				if (res.code !== 'owned') {
					throw createError({ statusCode: res.status, statusMessage: res.message });
				}
			} else {
				balance = res.balance;
			}
		}
		const anemo = await putS2Anemo(session.switchPid, {
			gear_kind: parsed.gearKind,
			gear_id: parsed.gearId,
			main_skill: parsed.mainSkill,
			price: parsed.price,
			source: 'rewards',
			label: item.name,
			item_id: item.item,
			game_ref: item.game_ref
		});
		if (!anemo) {
			throw createError({ statusCode: 502, statusMessage: 'Redeemed in Rewards, but could not reach the Splatoon 2 server. Click Send to Murch again shortly.' });
		}
		return { ok: true, anemo, balance };
	}

	throw createError({ statusCode: 400, statusMessage: 'Unknown gear order source.' });
});
