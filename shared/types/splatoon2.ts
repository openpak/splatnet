export type S2ModeKey = 'cPnt' | 'cVar' | 'cVlf' | 'cVgl' | 'cVcl';

export type S2ModeSlot = {
	rule: string;
	stages: [number, number];
};

export type S2VSPhase = {
	start: string;
	end: string;
	regular: S2ModeSlot;
	ranked: S2ModeSlot;
	league: S2ModeSlot;
};

export type S2CoopShift = {
	start: string;
	end: string;
	stage_id: number;
	weapons: number[];
	rare_weapon_id: number;
};

export type S2FestivalTeamInfo = {
	index: number;
	name: string;
	short_name: string;
	color?: [number, number, number, number];
};

export type S2FestivalSchedule = {
	id: number;
	version: number;
	teams: S2FestivalTeamInfo[];
	special_stage: number;
	announce: string;
	start: string;
	end: string;
	result: string;
};

export type S2SchedulesResponse = {
	available: boolean;
	generatedAt: string | null;
	vs: S2VSPhase[];
	coop: S2CoopShift[];
	festival: S2FestivalSchedule | null;
};

export type S2LeagueTeam = {
	tag_id: number;
	league_type: number;
	rank: number;
	point: number;
	best_point: number;
	members: number;
	players?: string[];
};

export type S2LeagueBoard = {
	league_id: string;
	teams: S2LeagueTeam[];
};

export type S2LeagueResponse = {
	available: boolean;
	leagues: S2LeagueBoard[];
};

export type S2XPowerPlayer = {
	subject: string;
	name?: string;
	rank: number;
	x_power: number;
	best_power: number;
	weapon_id: number;
};

export type S2XPowerBoard = {
	season_id: string;
	rule: number;
	players: S2XPowerPlayer[];
};

export type S2XPowerResponse = {
	available: boolean;
	xpowers: S2XPowerBoard[];
};

export type S2FestTally = {
	id: number;
	participants: number;
	team_participants: [number, number, number];
	team_scores: [number, number, number];
	leader: number | null;
};

export type S2SplatfestResponse = {
	nexAvailable: boolean;
	scheduleAvailable: boolean;
	schedule: S2FestivalSchedule | null;
	fests: S2FestTally[];
};
