import type { Phase } from '~~/shared/types/settings';

export function upcoming(phases: Phase[], now: number, limit: number): Phase[] {
	return phases.filter(phase => Date.parse(phase.Date) + phase.Time * 3600000 > now)
		.slice(0, limit).map((phase, index) => ({
			...phase, Direction: index % 2 ? 'left' : 'right', Blend: index % 2 ? 'alpha-blend' : 'bravo-blend'
		}));
}
