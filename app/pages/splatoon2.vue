<script setup lang="ts">
import '~/assets/css/index.css';
import {
	filterS2LeagueBoards,
	formatS2Power,
	isS2WindowActive,
	s2LeagueMode,
	s2RuleKeyFromCode,
	s2WeaponLabel
} from '~~/shared/splatoon2';

const { t, locale } = useI18n();

useHead({
	title: `${t('s2.title')} - OpenSplat`,
	meta: [{ name: 'description', content: t('s2.lede') }]
});

type S2Tab = 'rotations' | 'salmon' | 'league' | 'xpower' | 'splatfest';
const route = useRoute();
const validTabs: readonly S2Tab[] = ['rotations', 'salmon', 'league', 'xpower', 'splatfest'];
const initialTab = validTabs.includes(route.query.tab as S2Tab) ? (route.query.tab as S2Tab) : 'rotations';
const tab = ref<S2Tab>(initialTab);

const tabs = computed<{ id: S2Tab; label: string }[]>(() => [
	{ id: 'rotations', label: t('s2.tabs.rotations') },
	{ id: 'salmon', label: t('s2.tabs.salmon') },
	{ id: 'league', label: t('s2.tabs.league') },
	{ id: 'xpower', label: t('s2.tabs.xpower') },
	{ id: 'splatfest', label: t('s2.tabs.splatfest') }
]);

const { data: schedules, pending: schedPending, refresh: refreshSchedules } = await useFetch<S2SchedulesResponse>('/api/s2/schedules', { server: true });
const { data: leagues, pending: leaguePending, refresh: refreshLeagues } = await useFetch<S2LeagueResponse>('/api/s2/league', { server: true });
const { data: xpowers, pending: xpowerPending, refresh: refreshXPowers } = await useFetch<S2XPowerResponse>('/api/s2/xpower', { server: true });
const { data: festData, pending: festPending, refresh: refreshFest } = await useFetch<S2SplatfestResponse>('/api/s2/splatfest', { server: true });

useLive(() => {
	void refreshSchedules();
	if (tab.value === 'league') {
		void refreshLeagues();
	} else if (tab.value === 'xpower') {
		void refreshXPowers();
	} else if (tab.value === 'splatfest') {
		void refreshFest();
	}
}, 60);

watch(tab, (value) => {
	if (value === 'league') {
		void refreshLeagues();
	} else if (value === 'xpower') {
		void refreshXPowers();
	} else if (value === 'splatfest') {
		void refreshFest();
	}
});

const leagueFilter = ref<'all' | 'pair' | 'team'>('all');
const filteredLeagues = computed(() => filterS2LeagueBoards(leagues.value?.leagues ?? [], leagueFilter.value));

const xpowerRuleFilter = ref<number>(-1);
const filteredXPowers = computed(() => {
	const list = xpowers.value?.xpowers ?? [];
	if (xpowerRuleFilter.value < 0) {
		return list;
	}
	return list.filter(b => b.rule === xpowerRuleFilter.value);
});

const formatTime = (iso: string): string => new Date(iso).toLocaleString(locale.value, {
	weekday: 'short',
	month: 'short',
	day: 'numeric',
	hour: 'numeric',
	minute: '2-digit'
});

const formatShortTime = (iso: string): string => new Date(iso).toLocaleString(locale.value, {
	weekday: 'short',
	hour: 'numeric',
	minute: '2-digit'
});

const stageName = (id: number): string => {
	const key = `s2_stages.${id}`;
	const translated = t(key);
	return translated === key ? `#${id}` : translated;
};

const coopStageName = (id: number): string => {
	const key = `s2_coop_stages.${id}`;
	const translated = t(key);
	return translated === key ? `#${id}` : translated;
};

const modeName = (rule: string): string => {
	const key = `modes.${rule}`;
	const translated = t(key);
	return translated === key ? rule : translated;
};

const formatNum = (n: number): string => n.toLocaleString(locale.value);

const festTeamName = (festId: number, idx: number): string => {
	const sched = festData.value?.schedule;
	if (sched && sched.id === festId && sched.teams[idx]?.name) {
		return sched.teams[idx].name;
	}
	return idx === 0 ? t('fest.alpha') : t('fest.bravo');
};
</script>

<template>
  <div class="wrap page">
    <div class="relay-intro">
      <p class="eyebrow">
        Nintendo Switch
      </p>
      <h1>{{ $t('s2.title') }}</h1>
      <p class="lede">
        {{ $t('s2.lede') }}
      </p>
    </div>

    <div
      class="tabs"
      role="tablist"
    >
      <button
        v-for="item in tabs"
        :id="`s2-tab-${item.id}`"
        :key="item.id"
        role="tab"
        class="tab"
        :class="{ active: tab === item.id }"
        :aria-selected="tab === item.id"
        :aria-controls="`s2-panel-${item.id}`"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
    </div>
    <select
      v-model="tab"
      class="pillselect"
      :aria-label="$t('titles.mode')"
    >
      <option
        v-for="item in tabs"
        :key="item.id"
        :value="item.id"
      >
        {{ item.label }}
      </option>
    </select>

    <section
      v-show="tab === 'rotations'"
      id="s2-panel-rotations"
      role="tabpanel"
      aria-labelledby="s2-tab-rotations"
    >
      <p
        v-if="schedPending && !schedules"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!schedules?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s2.rotations_off') }}</h2>
        <p>{{ $t('s2.rotations_off_hint') }}</p>
      </div>
      <div
        v-else-if="!schedules.vs.length"
        class="card empty-card"
      >
        <h2>{{ $t('page.stages_none') }}</h2>
        <p>{{ $t('page.stages_hint') }}</p>
      </div>
      <div v-else>
        <section
          v-for="phase in schedules.vs"
          :key="phase.start"
          class="phase"
        >
          <h2>
            <span
              v-if="isS2WindowActive(phase.start, phase.end)"
              class="badge ok"
            >{{ $t('page.now') }}</span>
            {{ formatShortTime(phase.start) }} {{ $t('page.until') }} {{ formatShortTime(phase.end) }}
          </h2>
          <div class="s2-grid">
            <article class="card s2-mode-card">
              <h3>{{ $t('titles.regular') }}</h3>
              <p class="s2-rule">
                {{ modeName(phase.regular.rule) }}
              </p>
              <ul class="s2-stage-list">
                <li
                  v-for="id in phase.regular.stages"
                  :key="id"
                >
                  {{ stageName(id) }}
                </li>
              </ul>
            </article>
            <article class="card s2-mode-card">
              <h3>{{ $t('titles.ranked') }}</h3>
              <p class="s2-rule">
                {{ modeName(phase.ranked.rule) }}
              </p>
              <ul class="s2-stage-list">
                <li
                  v-for="id in phase.ranked.stages"
                  :key="id"
                >
                  {{ stageName(id) }}
                </li>
              </ul>
            </article>
            <article class="card s2-mode-card">
              <h3>{{ $t('s2.tabs.league') }}</h3>
              <p class="s2-rule">
                {{ modeName(phase.league.rule) }}
              </p>
              <ul class="s2-stage-list">
                <li
                  v-for="id in phase.league.stages"
                  :key="id"
                >
                  {{ stageName(id) }}
                </li>
              </ul>
            </article>
          </div>
        </section>
      </div>
    </section>

    <section
      v-show="tab === 'salmon'"
      id="s2-panel-salmon"
      role="tabpanel"
      aria-labelledby="s2-tab-salmon"
    >
      <p
        v-if="schedPending && !schedules"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!schedules?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s2.rotations_off') }}</h2>
        <p>{{ $t('s2.rotations_off_hint') }}</p>
      </div>
      <div
        v-else-if="!schedules.coop.length"
        class="card empty-card"
      >
        <h2>{{ $t('s2.salmon_none') }}</h2>
        <p>{{ $t('s2.salmon_none_hint') }}</p>
      </div>
      <div
        v-else
        class="s2-grid"
      >
        <article
          v-for="shift in schedules.coop"
          :key="shift.start"
          class="card s2-mode-card"
        >
          <h3>
            {{ coopStageName(shift.stage_id) }}
            <span
              v-if="isS2WindowActive(shift.start, shift.end)"
              class="badge ok"
            >{{ $t('s2.open_now') }}</span>
          </h3>
          <p class="s2-rule">
            {{ formatTime(shift.start) }} – {{ formatTime(shift.end) }}
          </p>
          <ul class="roster">
            <li
              v-for="(w, idx) in shift.weapons"
              :key="`${shift.start}-${idx}`"
            >
              {{ w < 0 ? $t('s2.random_weapon') : `${$t('live.weapon')} ${s2WeaponLabel(w)}` }}
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section
      v-show="tab === 'league'"
      id="s2-panel-league"
      role="tabpanel"
      aria-labelledby="s2-tab-league"
    >
      <div class="s2-filters">
        <button
          class="tab"
          :class="{ active: leagueFilter === 'all' }"
          @click="leagueFilter = 'all'"
        >
          {{ $t('s2.all_modes') }}
        </button>
        <button
          class="tab"
          :class="{ active: leagueFilter === 'pair' }"
          @click="leagueFilter = 'pair'"
        >
          {{ $t('s2.league_pair') }}
        </button>
        <button
          class="tab"
          :class="{ active: leagueFilter === 'team' }"
          @click="leagueFilter = 'team'"
        >
          {{ $t('s2.league_team') }}
        </button>
      </div>

      <p
        v-if="leaguePending && !leagues"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!leagues?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s2.nex_off') }}</h2>
        <p>{{ $t('s2.nex_off_hint') }}</p>
      </div>
      <div
        v-else-if="!filteredLeagues.length"
        class="card empty-card"
      >
        <h2>{{ $t('s2.league_none') }}</h2>
        <p>{{ $t('s2.league_none_hint') }}</p>
      </div>
      <div v-else>
        <section
          v-for="board in filteredLeagues"
          :key="board.league_id"
          class="phase"
        >
          <h2>{{ $t('s2.rotation_id', { id: board.league_id }) }}</h2>
          <div class="card s2-table-wrap">
            <table class="s2-table">
              <thead>
                <tr>
                  <th>{{ $t('s2.col_rank') }}</th>
                  <th>{{ $t('titles.mode') }}</th>
                  <th>{{ $t('s2.col_team') }}</th>
                  <th class="num">
                    {{ $t('s2.col_best_power') }}
                  </th>
                  <th class="num">
                    {{ $t('s2.col_current_power') }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="team in board.teams"
                  :key="team.tag_id"
                >
                  <td class="num">
                    #{{ team.rank }}
                  </td>
                  <td>
                    <span class="badge">
                      {{ s2LeagueMode(team.league_type, board.league_id) === 'team' ? $t('s2.league_team') : $t('s2.league_pair') }}
                    </span>
                  </td>
                  <td>
                    <template v-if="team.players?.length">
                      {{ team.players.join(', ') }}
                    </template>
                    <template v-else>
                      {{ $t('s2.team_tag', { id: team.tag_id, count: team.members }) }}
                    </template>
                  </td>
                  <td class="num">
                    <strong>{{ formatS2Power(team.best_point) }}</strong>
                  </td>
                  <td class="num">
                    {{ formatS2Power(team.point) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <section
      v-show="tab === 'xpower'"
      id="s2-panel-xpower"
      role="tabpanel"
      aria-labelledby="s2-tab-xpower"
    >
      <div class="s2-filters">
        <button
          class="tab"
          :class="{ active: xpowerRuleFilter === -1 }"
          @click="xpowerRuleFilter = -1"
        >
          {{ $t('s2.all_modes') }}
        </button>
        <button
          v-for="ruleCode in [0, 1, 2, 3]"
          :key="ruleCode"
          class="tab"
          :class="{ active: xpowerRuleFilter === ruleCode }"
          @click="xpowerRuleFilter = ruleCode"
        >
          {{ modeName(s2RuleKeyFromCode(ruleCode)) }}
        </button>
      </div>

      <p
        v-if="xpowerPending && !xpowers"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!xpowers?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s2.nex_off') }}</h2>
        <p>{{ $t('s2.nex_off_hint') }}</p>
      </div>
      <div
        v-else-if="!filteredXPowers.length"
        class="card empty-card"
      >
        <h2>{{ $t('s2.xpower_none') }}</h2>
        <p>{{ $t('s2.xpower_none_hint') }}</p>
      </div>
      <div v-else>
        <section
          v-for="board in filteredXPowers"
          :key="`${board.season_id}-${board.rule}`"
          class="phase"
        >
          <h2>
            {{ modeName(s2RuleKeyFromCode(board.rule)) }}
            <span class="badge">{{ $t('s2.season_id', { id: board.season_id }) }}</span>
          </h2>
          <div class="card s2-table-wrap">
            <table class="s2-table">
              <thead>
                <tr>
                  <th>{{ $t('s2.col_rank') }}</th>
                  <th>{{ $t('s2.col_player') }}</th>
                  <th class="num">
                    {{ $t('s2.col_xpower') }}
                  </th>
                  <th class="num">
                    {{ $t('s2.col_best_power') }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="player in board.players"
                  :key="player.subject"
                >
                  <td class="num">
                    #{{ player.rank }}
                  </td>
                  <td>{{ player.name || $t('live.unknown') }}</td>
                  <td class="num">
                    <strong>{{ formatS2Power(player.x_power) }}</strong>
                  </td>
                  <td class="num">
                    {{ formatS2Power(player.best_power) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <section
      v-show="tab === 'splatfest'"
      id="s2-panel-splatfest"
      role="tabpanel"
      aria-labelledby="s2-tab-splatfest"
    >
      <p
        v-if="festPending && !festData"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <template v-else>
        <article
          v-if="festData?.schedule"
          class="card team"
        >
          <h2>{{ festData.schedule.teams.map(tm => tm.name).join(' vs ') }}</h2>
          <p>{{ formatTime(festData.schedule.start) }} – {{ formatTime(festData.schedule.end) }}</p>
          <p>{{ $t('live.result') }} · {{ formatTime(festData.schedule.result) }}</p>
        </article>

        <div
          v-if="!festData?.nexAvailable && !festData?.schedule"
          class="card empty-card"
        >
          <h2>{{ $t('s2.nex_off') }}</h2>
          <p>{{ $t('s2.nex_off_hint') }}</p>
        </div>
        <div
          v-else-if="!festData?.fests?.length"
          class="card empty-card"
        >
          <h2>{{ $t('fest.none') }}</h2>
          <p>{{ $t('fest.none_hint') }}</p>
        </div>
        <div v-else>
          <section
            v-for="fest in festData.fests"
            :key="fest.id"
            class="fest-source"
          >
            <h2>{{ $t('fest.fest_n', { id: fest.id }) }}</h2>
            <div class="teams">
              <article
                v-for="idx in [0, 1]"
                :key="idx"
                class="card team"
                :class="idx === 0 ? 'alpha' : 'bravo'"
              >
                <h3>
                  {{ festTeamName(fest.id, idx) }}
                  <span
                    v-if="fest.leader === idx"
                    class="badge ok"
                  >{{ $t('fest.leading') }}</span>
                </h3>
                <dl>
                  <dt>{{ $t('fest.votes') }}</dt>
                  <dd>{{ formatNum(fest.team_participants[idx] ?? 0) }}</dd>
                  <dt>{{ $t('s2.clout') }}</dt>
                  <dd>{{ formatNum(fest.team_scores[idx] ?? 0) }}</dd>
                </dl>
              </article>
            </div>
          </section>
        </div>
      </template>
    </section>
  </div>
</template>
