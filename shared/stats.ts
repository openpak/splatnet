import type { Battle } from '~~/shared/types/history';

export function usage(battles: Battle[], key: 'weapon' | 'head' | 'clothes' | 'shoes'): { id: number; games: number; wins: number; paint: number }[] {
	const counts = new Map<number, { id: number; games: number; wins: number; paint: number }>();
	for (const battle of battles) {
		const id = battle[key];
		if (!Number.isInteger(id)) {
			continue;
		}
		const row = counts.get(id) ?? { id, games: 0, wins: 0, paint: 0 };
		row.games++;
		row.wins += Number(battle.won);
		row.paint += battle.paint;
		counts.set(id, row);
	}
	return [...counts.values()].sort((a, b) => b.games - a.games || a.id - b.id);
}
