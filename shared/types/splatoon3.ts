export type S3ModeKind = 'regular' | 'bankara_series' | 'bankara_open' | 'x' | 'league';

export type S3ModeSlot = {
	kind: S3ModeKind;
	rule: number;
	rule_name: string;
	stages: number[];
};

export type S3VSSlot = {
	start: string;
	end: string;
	modes: S3ModeSlot[];
};

export type S3CoopShift = {
	kind: 'normal' | 'big_run' | 'eggstra_work';
	id?: string;
	title?: string;
	start: string;
	end: string;
	shift_id: string;
	stage: number;
	boss: string;
	kuma_weapon: number;
	main_weapons: number[];
	gold_border?: number;
	silver_border?: number;
	bronze_border?: number;
};

export type S3ChallengeSlot = {
	start: string;
	end: string;
};

export type S3Challenge = {
	id: string;
	title?: string;
	event_type_id: string;
	rule: number;
	rule_name: string;
	stages: number[];
	start: string;
	end: string;
	slots: S3ChallengeSlot[];
};

export type S3ScheduleResponse = {
	available: boolean;
	generatedAt: string | null;
	setId: string | null;
	vs: S3VSSlot[];
	coop: S3CoopShift[];
	challenges: S3Challenge[];
};

export type S3FestView = {
	id: string;
	state: string;
	regions: string[];
	game_data: string;
	game_data_revision: string;
	teams: string[];
	times: Record<string, string>;
	entries_per_team: Record<string, number>;
	matches: number;
	team_matches?: Record<string, number>;
	team_wins?: Record<string, number>;
	leader?: string;
};

export type S3FestsResponse = {
	available: boolean;
	fests: S3FestView[];
};

export type S3LeaderboardEntry = {
	rank: number;
	tied_rank: number;
	score: number;
	nickname?: string;
	updated_at: string;
};

export type S3LeaderboardChart = {
	chart: string;
	total_count: number;
	top: S3LeaderboardEntry[];
};

export type S3GlobalCounter = {
	season: string;
	count: number;
	holder_count: number;
	start_time?: string;
	end_time?: string;
	updated_at?: string;
};

export type S3LeaderboardsResponse = {
	available: boolean;
	charts: S3LeaderboardChart[];
	globalCounters: S3GlobalCounter[];
};

export type S3GesoTownOrder = {
	gear_kind: number; // 0=Head, 1=Clothes, 2=Shoes
	gear_id: number;
	main_skill: number;
	price: number;
	source?: string;
	label?: string;
	item_id?: string;
	game_ref?: string;
	ordered_at?: number;
};

export type S3GesoTownStatus = {
	pid: number;
	uid: string;
	order: S3GesoTownOrder | null;
	queue?: S3GesoTownOrder[];
};

export type S3GesoTownOffer = {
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

export type S3RewardsGearItem = {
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

export type S3ShopResponse = {
	signedIn: boolean;
	switchLinked: boolean;
	nplnAvailable: boolean;
	rewardsAvailable: boolean;
	balance: number;
	gesotown: S3GesoTownStatus | null;
	offers: S3GesoTownOffer[];
	rewardsItems: S3RewardsGearItem[];
};
