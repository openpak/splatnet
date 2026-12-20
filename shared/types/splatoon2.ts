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

export type S2AnemoOrder = {
	gear_kind: number;
	gear_id: number;
	main_skill: number;
	price: number;
	source?: string;
	label?: string;
	item_id?: string;
	game_ref?: string;
	ordered_at?: string;
};

export type S2AnemoStatus = {
	pending: S2AnemoOrder | null;
	queue?: S2AnemoOrder[];
	completed_count: number;
	last_picked_up_at?: string;
};

export type S2AnnieOffer = {
	offer_id: string;
	name: string;
	brand: string;
	gear_kind: number;
	gear_id: number;
	main_skill: number;
	price: number;
	ends_at: string;
	preview_url?: string;
};

export type S2RewardsGearItem = {
	item: string;
	game_ref: string;
	slot: string;
	name: string;
	price: number;
	owned: boolean;
	gear_kind: number;
	gear_id: number;
	main_skill: number;
	preview_url?: string;
};

export type S2ShopResponse = {
	signedIn: boolean;
	switchLinked: boolean;
	nexAvailable: boolean;
	rewardsAvailable: boolean;
	balance: number;
	anemo: S2AnemoStatus | null;
	annie: S2AnnieOffer[];
	rewardsItems: S2RewardsGearItem[];
};

export type S2PlayLogEntry = {
	id: string;
	data_id?: number;
	kind: 'playlog' | 'vs' | 'salmon_run' | string;
	recorded_at: string;
	payload_bytes: number;
	meta?: string;
};

export type S2HistoryResponse = {
	signedIn: boolean;
	switchLinked: boolean;
	available: boolean;
	entries: S2PlayLogEntry[];
};
