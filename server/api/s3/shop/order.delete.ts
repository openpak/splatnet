import { createError, setResponseHeader } from 'h3';

export default defineEventHandler(async (event) => {
	setResponseHeader(event, 'cache-control', 'no-store');
	const session = currentSession(event);
	if (!session) {
		throw createError({ statusCode: 401, statusMessage: 'Sign in with your OpenPak account first.' });
	}
	if (!session.switchPid) {
		throw createError({ statusCode: 400, statusMessage: 'No Nintendo Switch is linked to this account.' });
	}
	const gesotown = await deleteS3GesoTown(session.switchPid);
	if (!gesotown) {
		throw createError({ statusCode: 502, statusMessage: 'Could not reach the Splatoon 3 server.' });
	}
	return { ok: true, gesotown };
});
