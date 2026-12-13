import postgres from 'postgres';

const config = useRuntimeConfig();
const { postgresURI } = config;

const sql = postgres(postgresURI, { connect_timeout: 5, connection: { statement_timeout: 5000 } });

export async function fetchMatches(): Promise<Match[]> {
	return sql<Match[]>`
		SELECT g.id::text, g.participants::float8[] AS participants, s.game_mode::int,
		       coalesce(nullif(g.max_participants, 0), 8) AS capacity
		FROM matchmaking.gatherings g JOIN matchmaking.matchmake_sessions s USING (id)
		WHERE cardinality(g.participants) > 0 AND g.registered AND s.open_participation
		  AND s.game_mode <> 3 AND NOT coalesce(s.user_password_enabled, false)
		  AND NOT coalesce(s.system_password_enabled, false)
		ORDER BY g.started_time DESC LIMIT 25`;
}

export async function fetchNexFests(): Promise<{ festId: number; players: number }[] | null> {
	try {
		const rows = await sql<{ splatfest_id: string; players: string }[]>`
			SELECT splatfest_id, count(*) AS players FROM ranking_splatoon.user_scores
			GROUP BY splatfest_id ORDER BY splatfest_id DESC LIMIT 50`;
		return rows.map(r => ({ festId: Number(r.splatfest_id), players: Number(r.players) }));
	} catch (error) {
		logger.error(error, 'Festival index unavailable');
		return null;
	}
}

export async function fetchNexFest(festId: number): Promise<NexFest | null> {
	try {
		const votes = await sql<{ team_id: number; n: string }[]>`
			SELECT team_id, count(*) AS n FROM ranking_splatoon.user_scores
			WHERE splatfest_id = ${festId} AND team_id IN (0,1) GROUP BY team_id`;
		const wins = await sql<{ team_id: number; n: string }[]>`
			SELECT team_id, COALESCE(sum(team_score), 0) AS n FROM ranking_splatoon.results
			WHERE splatfest_id = ${festId} AND team_id IN (0,1) GROUP BY team_id`;
		const leaders = await sql<{ pid: number; score: number; team: number }[]>`
			SELECT uploader_pid::float8 AS pid, score::float8, team_id AS team FROM ranking_splatoon.user_scores
			WHERE splatfest_id = ${festId} AND team_id IN (0,1) ORDER BY score DESC, uploader_pid LIMIT 10`;
		const names = await fetchPNIDs(leaders.map(row => row.pid));
		const out: NexFest = { festId, leaders: leaders.map(({ pid, score, team }) => ({ name: names[pid]?.username || null, score, team })), votes: [0, 0], wins: [0, 0], players: 0 };
		for (const r of votes) {
			out.votes[r.team_id] = Number(r.n);
			out.players += Number(r.n);
		}
		for (const r of wins) {
			out.wins[r.team_id] = Number(r.n);
		}
		return out;
	} catch (error) {
		logger.error(error, 'Competition unavailable');
		return null;
	}
}
