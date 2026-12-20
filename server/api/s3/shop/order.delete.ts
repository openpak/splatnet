import { createError, getQuery, setResponseHeader } from 'h3';

export default defineEventHandler(async (event) => {
	setResponseHeader(event, 'cache-control', 'no-store');
	const session = currentSession(event);
	if (!session) {
		throw createError({ statusCode: 401, statusMessage: 'Sign in with your OpenPak account first.' });
	}
	if (!session.switchPid) {
		throw createError({ statusCode: 400, statusMessage: 'No Nintendo Switch is linked to this account.' });
	}
	const q = getQuery(event);
	const opts: { index?: number; scope?: 'queue' | 'all' } = {};
	if (typeof q.index === 'string' && q.index.trim() !== '') {
		const idx = Number(q.index);
		if (!Number.isInteger(idx) || idx < 0) {
			throw createError({ statusCode: 400, statusMessage: 'Invalid queue index.' });
		}
		opts.index = idx;
	} else if (q.scope === 'queue' || q.scope === 'all') {
		opts.scope = q.scope;
	}
	const gesotown = await deleteS3GesoTown(session.switchPid, opts);
	if (!gesotown) {
		throw createError({ statusCode: 502, statusMessage: 'Could not reach the Splatoon 3 server.' });
	}
	return { ok: true, gesotown };
});
