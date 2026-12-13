type FestivalTeam = { Color?: string; ShortName?: Partial<Record<string, string>> };

// The third entry is a neutral ink colour. Only the first two are competing teams.
export function teamNames(teams: FestivalTeam[]): string[] {
	return [0, 1].map((index) => {
		const labels = teams[index]?.ShortName;
		const name = labels?.USen || labels?.EUen || labels?.JPja;
		if (!name) {
			throw new Error('Missing festival team name');
		}
		return name;
	});
}
