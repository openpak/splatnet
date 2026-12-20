<script setup lang="ts">
import '~/assets/css/index.css';
import {
	filterS2LeagueBoards,
	formatS2Power,
	isS2WindowActive,
	s2GearKindKey,
	s2LeagueMode,
	s2RuleKeyFromCode,
	s2WeaponLabel
} from '~~/shared/splatoon2';
import { s2CoopStageImage, s2StageImage } from '~~/shared/stageArt';

const { t, locale } = useI18n();

useHead({
	title: `${t('s2.title')} - OpenSplat`,
	meta: [{ name: 'description', content: t('s2.lede') }]
});

type S2Tab = 'rotations' | 'salmon' | 'league' | 'xpower' | 'splatfest' | 'shop' | 'history';
const route = useRoute();
const validTabs: readonly S2Tab[] = ['rotations', 'salmon', 'league', 'xpower', 'splatfest', 'shop', 'history'];
const initialTab = validTabs.includes(route.query.tab as S2Tab) ? (route.query.tab as S2Tab) : 'rotations';
const tab = ref<S2Tab>(initialTab);

const tabs = computed<{ id: S2Tab; label: string }[]>(() => [
	{ id: 'rotations', label: t('s2.tabs.rotations') },
	{ id: 'salmon', label: t('s2.tabs.salmon') },
	{ id: 'league', label: t('s2.tabs.league') },
	{ id: 'xpower', label: t('s2.tabs.xpower') },
	{ id: 'splatfest', label: t('s2.tabs.splatfest') },
	{ id: 'shop', label: t('s2.tabs.shop') },
	{ id: 'history', label: t('s2.tabs.history') }
]);

const reqHeaders = useRequestHeaders(['cookie']);
const { data: schedules, pending: schedPending, refresh: refreshSchedules } = await useFetch<S2SchedulesResponse>('/api/s2/schedules', { server: true });
const { data: leagues, pending: leaguePending, refresh: refreshLeagues } = await useFetch<S2LeagueResponse>('/api/s2/league', { server: true });
const { data: xpowers, pending: xpowerPending, refresh: refreshXPowers } = await useFetch<S2XPowerResponse>('/api/s2/xpower', { server: true });
const { data: festData, pending: festPending, refresh: refreshFest } = await useFetch<S2SplatfestResponse>('/api/s2/splatfest', { server: true });
const { data: shopData, pending: shopPending, refresh: refreshShop } = await useFetch<S2ShopResponse>('/api/s2/shop', { server: true, headers: reqHeaders });
const { data: historyData, pending: historyPending, refresh: refreshHistory } = await useFetch<S2HistoryResponse>('/api/s2/history', { server: true, headers: reqHeaders });

const shopBusy = ref(false);
const shopMessage = ref('');
const shopError = ref('');

async function placeOrder(payload: { source: 'annie'; offer_id: string } | { source: 'rewards'; game_ref: string }) {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	const hadActive = Boolean(shopData.value?.anemo?.pending);
	try {
		const res = await $fetch<{ ok: boolean; anemo?: S2AnemoStatus }>('/api/s2/shop/order', { method: 'POST', body: payload });
		const queued = hadActive && Boolean(res?.anemo?.queue?.length);
		shopMessage.value = queued ? t('s2.shop.queued_ok') : t('s2.shop.ordered_ok');
		await refreshShop();
	} catch (e: unknown) {
		const err = e as { data?: { statusMessage?: string }; statusMessage?: string };
		shopError.value = err?.data?.statusMessage || err?.statusMessage || t('s2.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

async function cancelOrder() {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	try {
		await $fetch('/api/s2/shop/order', { method: 'DELETE' });
		shopMessage.value = t('s2.shop.cancelled_ok');
		await refreshShop();
	} catch {
		shopError.value = t('s2.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

async function removeQueuedOrder(index: number) {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	try {
		await $fetch(`/api/s2/shop/order?index=${index}`, { method: 'DELETE' });
		shopMessage.value = t('s2.shop.queue_removed_ok');
		await refreshShop();
	} catch {
		shopError.value = t('s2.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

async function clearQueuedOrders() {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	try {
		await $fetch('/api/s2/shop/order?scope=queue', { method: 'DELETE' });
		shopMessage.value = t('s2.shop.queue_cleared_ok');
		await refreshShop();
	} catch {
		shopError.value = t('s2.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

const orderDisplayLabel = (ord: S2AnemoOrder): string => {
	if (ord.label) {
		return ord.label;
	}
	if (ord.item_id) {
		const match = shopData.value?.rewardsItems.find(it => it.item === ord.item_id);
		if (match?.name) {
			return match.name;
		}
	}
	return `#${ord.gear_id}`;
};

const skillName = (id: number): string => {
	const s2Key = `s2.skills.${id}`;
	const s2Val = t(s2Key);
	if (s2Val !== s2Key) {
		return s2Val;
	}
	const s1Key = `abilities.${id}`;
	const s1Val = t(s1Key);
	return s1Val === s1Key ? `#${id}` : s1Val;
};

const gearKindLabel = (kind: number): string => t(`live.${s2GearKindKey(kind)}`);

const historyKindLabel = (kind: string): string => {
	if (kind === 'vs') {
		return t('s2.history.kind_vs');
	}
	if (kind === 'salmon_run') {
		return t('s2.tabs.salmon');
	}
	return t('s2.history.kind_playlog');
};

const formatBytes = (bytes: number): string => {
	if (bytes >= 1024) {
		return `${(bytes / 1024).toFixed(1)} KB`;
	}
	return `${formatNum(bytes)} B`;
};

useLive(() => {
	void refreshSchedules();
	if (tab.value === 'league') {
		void refreshLeagues();
	} else if (tab.value === 'xpower') {
		void refreshXPowers();
	} else if (tab.value === 'splatfest') {
		void refreshFest();
	} else if (tab.value === 'shop') {
		void refreshShop();
	} else if (tab.value === 'history') {
		void refreshHistory();
	}
}, 60);

watch(tab, (value) => {
	if (value === 'league') {
		void refreshLeagues();
	} else if (value === 'xpower') {
		void refreshXPowers();
	} else if (value === 'splatfest') {
		void refreshFest();
	} else if (value === 'shop') {
		void refreshShop();
	} else if (value === 'history') {
		void refreshHistory();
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

const shopSlotFilter = ref<'all' | 'head' | 'clothes' | 'shoes'>('all');
const shopSearch = ref('');
const shopLimit = ref(36);

watch([shopSlotFilter, shopSearch], () => {
	shopLimit.value = 36;
});

const filteredRewardsItems = computed(() => {
	const all = shopData.value?.rewardsItems ?? [];
	const q = shopSearch.value.trim().toLowerCase();
	return all.filter((it) => {
		if (shopSlotFilter.value !== 'all' && s2GearKindKey(it.gear_kind) !== shopSlotFilter.value) {
			return false;
		}
		if (!q) {
			return true;
		}
		return it.name.toLowerCase().includes(q) || skillName(it.main_skill).toLowerCase().includes(q);
	});
});

const visibleRewardsItems = computed(() => filteredRewardsItems.value.slice(0, shopLimit.value));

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
              <ul class="s2-stage-cards">
                <li
                  v-for="id in phase.regular.stages"
                  :key="id"
                >
                  <figure class="s2-stage-card">
                    <div class="stage-media">
                      <img
                        :src="s2StageImage(id)"
                        :alt="stageName(id)"
                        loading="lazy"
                      >
                    </div>
                    <figcaption>{{ stageName(id) }}</figcaption>
                  </figure>
                </li>
              </ul>
            </article>
            <article class="card s2-mode-card">
              <h3>{{ $t('titles.ranked') }}</h3>
              <p class="s2-rule">
                {{ modeName(phase.ranked.rule) }}
              </p>
              <ul class="s2-stage-cards">
                <li
                  v-for="id in phase.ranked.stages"
                  :key="id"
                >
                  <figure class="s2-stage-card">
                    <div class="stage-media">
                      <img
                        :src="s2StageImage(id)"
                        :alt="stageName(id)"
                        loading="lazy"
                      >
                    </div>
                    <figcaption>{{ stageName(id) }}</figcaption>
                  </figure>
                </li>
              </ul>
            </article>
            <article class="card s2-mode-card">
              <h3>{{ $t('s2.tabs.league') }}</h3>
              <p class="s2-rule">
                {{ modeName(phase.league.rule) }}
              </p>
              <ul class="s2-stage-cards">
                <li
                  v-for="id in phase.league.stages"
                  :key="id"
                >
                  <figure class="s2-stage-card">
                    <div class="stage-media">
                      <img
                        :src="s2StageImage(id)"
                        :alt="stageName(id)"
                        loading="lazy"
                      >
                    </div>
                    <figcaption>{{ stageName(id) }}</figcaption>
                  </figure>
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
          class="card s2-mode-card s2-has-hero"
        >
          <div class="s2-stage-hero">
            <img
              :src="s2CoopStageImage(shift.stage_id)"
              :alt="coopStageName(shift.stage_id)"
              loading="lazy"
            >
          </div>
          <div class="s2-hero-body">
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
          </div>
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

    <section
      v-show="tab === 'shop'"
      id="s2-panel-shop"
      role="tabpanel"
      aria-labelledby="s2-tab-shop"
    >
      <p
        v-if="shopPending && !shopData"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <template v-else-if="shopData">
        <div class="card s2-shop-bar">
          <div>
            <h2>{{ $t('s2.shop.title') }}</h2>
            <p class="lede">
              {{ $t('s2.shop.lede') }}
            </p>
          </div>
          <div class="s2-shop-status">
            <span
              v-if="shopData.signedIn && shopData.rewardsAvailable"
              class="badge ok"
            >{{ $t('s2.shop.balance', { pts: formatNum(shopData.balance) }) }}</span>
            <a
              v-if="!shopData.signedIn"
              class="btn primary"
              href="/auth/login?next=%2Fsplatoon2%3Ftab%3Dshop"
            >{{ $t('nav.signin') }}</a>
            <a
              v-else-if="!shopData.switchLinked"
              class="btn"
              href="https://openpak.org/account"
            >{{ $t('s2.shop.link_switch') }}</a>
            <a
              v-else
              class="btn ghost"
              href="https://openpak.org/account/rewards"
            >{{ $t('s2.shop.open_rewards') }}</a>
          </div>
        </div>

        <p
          v-if="shopMessage"
          class="card s2-msg ok"
          role="status"
        >
          {{ shopMessage }}
        </p>
        <p
          v-if="shopError"
          class="card s2-msg err"
          role="alert"
        >
          {{ shopError }}
        </p>
        <p
          v-else-if="shopData.signedIn && shopData.switchLinked && !shopData.nexAvailable"
          class="card s2-msg err"
          role="alert"
        >
          {{ $t('s2.shop.unavailable_notice') }}
        </p>

        <article
          v-if="shopData.anemo?.pending"
          class="card s2-pending"
        >
          <div>
            <span class="badge ok">{{ $t('s2.shop.pending_badge') }}</span>
            <h3>{{ orderDisplayLabel(shopData.anemo.pending) }}</h3>
            <p>
              {{ gearKindLabel(shopData.anemo.pending.gear_kind) }} · {{ skillName(shopData.anemo.pending.main_skill) }} ·
              {{ shopData.anemo.pending.price === 0 ? $t('s2.shop.free_murch') : $t('s2.shop.cash_price', { price: formatNum(shopData.anemo.pending.price) }) }}
            </p>
            <p class="empty">
              {{ $t('s2.shop.pickup_hint') }}
            </p>
          </div>
          <button
            class="btn"
            :disabled="shopBusy"
            @click="cancelOrder"
          >
            {{ $t('s2.shop.cancel') }}
          </button>
        </article>

        <section
          v-if="shopData.anemo?.queue?.length"
          class="card s3-queue"
        >
          <div class="s3-queue-head">
            <div>
              <h3>{{ $t('s2.shop.queue_title', { count: formatNum(shopData.anemo.queue.length) }) }}</h3>
              <p class="empty">
                {{ $t('s2.shop.queue_hint') }}
              </p>
            </div>
            <button
              v-if="shopData.anemo.queue.length > 1"
              class="btn"
              :disabled="shopBusy"
              @click="clearQueuedOrders"
            >
              {{ $t('s2.shop.clear_queue') }}
            </button>
          </div>
          <ol class="s3-queue-list">
            <li
              v-for="(queued, idx) in shopData.anemo.queue"
              :key="`${queued.item_id || queued.gear_id}-${idx}`"
              class="s3-queue-row"
            >
              <div>
                <strong>#{{ idx + 1 }} · {{ orderDisplayLabel(queued) }}</strong>
                <p class="empty">
                  {{ gearKindLabel(queued.gear_kind) }} · {{ skillName(queued.main_skill) }} ·
                  {{ queued.price === 0 ? $t('s2.shop.free_murch') : $t('s2.shop.cash_price', { price: formatNum(queued.price) }) }}
                </p>
              </div>
              <button
                class="btn"
                :disabled="shopBusy"
                @click="removeQueuedOrder(idx)"
              >
                {{ $t('s2.shop.remove_queue') }}
              </button>
            </li>
          </ol>
        </section>

        <section
          v-if="shopData.rewardsItems.length"
          class="phase"
        >
          <h2>{{ $t('s2.shop.rewards_title') }}</h2>
          <p class="lede">
            {{ $t('s2.shop.rewards_hint') }}
          </p>
          <div class="s2-shop-controls">
            <div class="s2-filters">
              <button
                class="tab"
                :class="{ active: shopSlotFilter === 'all' }"
                @click="shopSlotFilter = 'all'"
              >
                {{ $t('s2.filter_all') }} ({{ formatNum(shopData.rewardsItems.length) }})
              </button>
              <button
                class="tab"
                :class="{ active: shopSlotFilter === 'head' }"
                @click="shopSlotFilter = 'head'"
              >
                {{ $t('live.head') }}
              </button>
              <button
                class="tab"
                :class="{ active: shopSlotFilter === 'clothes' }"
                @click="shopSlotFilter = 'clothes'"
              >
                {{ $t('live.clothes') }}
              </button>
              <button
                class="tab"
                :class="{ active: shopSlotFilter === 'shoes' }"
                @click="shopSlotFilter = 'shoes'"
              >
                {{ $t('live.shoes') }}
              </button>
            </div>
            <input
              v-model="shopSearch"
              class="s2-search"
              type="search"
              :placeholder="$t('s2.shop.search_placeholder')"
              :aria-label="$t('s2.shop.search_placeholder')"
            >
          </div>
          <p
            v-if="!filteredRewardsItems.length"
            class="empty"
          >
            {{ $t('s2.shop.no_matches') }}
          </p>
          <template v-else>
            <div class="s2-grid">
              <article
                v-for="item in visibleRewardsItems"
                :key="item.item"
                class="card s2-gear-card"
              >
                <div class="s2-gear-meta">
                  <span class="badge">{{ gearKindLabel(item.gear_kind) }}</span>
                  <span
                    v-if="item.owned"
                    class="badge ok"
                  >{{ $t('s2.shop.owned') }}</span>
                  <span
                    v-else
                    class="badge"
                  >{{ $t('s2.shop.pts_price', { pts: formatNum(item.price) }) }}</span>
                </div>
                <img
                  v-if="item.preview_url"
                  class="s2-gear-img"
                  :src="item.preview_url"
                  :alt="item.name"
                  width="96"
                  height="96"
                  loading="lazy"
                >
                <h3>{{ item.name }}</h3>
                <p class="s2-rule">
                  {{ skillName(item.main_skill) }}
                </p>
                <button
                  class="btn primary"
                  :disabled="shopBusy || !shopData.signedIn || !shopData.switchLinked || !shopData.nexAvailable"
                  @click="placeOrder({ source: 'rewards', game_ref: item.game_ref })"
                >
                  {{ item.owned ? $t('s2.shop.send_murch') : $t('s2.shop.redeem_order') }}
                </button>
              </article>
            </div>
            <div
              v-if="filteredRewardsItems.length > visibleRewardsItems.length"
              class="s2-load-more"
            >
              <p class="empty">
                {{ $t('s2.shop.showing_count', { shown: formatNum(visibleRewardsItems.length), total: formatNum(filteredRewardsItems.length) }) }}
              </p>
              <button
                class="btn"
                @click="shopLimit += 36"
              >
                {{ $t('s2.shop.show_more') }}
              </button>
            </div>
          </template>
        </section>

        <section class="phase">
          <h2>{{ $t('s2.shop.annie_title') }}</h2>
          <p class="lede">
            {{ $t('s2.shop.annie_hint') }}
          </p>
          <div class="s2-grid">
            <article
              v-for="offer in shopData.annie"
              :key="offer.offer_id"
              class="card s2-gear-card"
            >
              <div class="s2-gear-meta">
                <span class="badge">{{ gearKindLabel(offer.gear_kind) }}</span>
                <span class="badge">{{ offer.brand }}</span>
              </div>
              <img
                v-if="offer.preview_url"
                class="s2-gear-img"
                :src="offer.preview_url"
                :alt="offer.name"
                width="96"
                height="96"
                loading="lazy"
              >
              <h3>{{ offer.name }}</h3>
              <p class="s2-rule">
                {{ skillName(offer.main_skill) }}
              </p>
              <p class="empty">
                {{ $t('s2.shop.cash_price', { price: formatNum(offer.price) }) }} · {{ $t('page.until') }} {{ formatShortTime(offer.ends_at) }}
              </p>
              <button
                class="btn"
                :disabled="shopBusy || !shopData.signedIn || !shopData.switchLinked || !shopData.nexAvailable"
                @click="placeOrder({ source: 'annie', offer_id: offer.offer_id })"
              >
                {{ $t('s2.shop.order_murch') }}
              </button>
            </article>
          </div>
        </section>
      </template>
    </section>

    <section
      v-show="tab === 'history'"
      id="s2-panel-history"
      role="tabpanel"
      aria-labelledby="s2-tab-history"
    >
      <p
        v-if="historyPending && !historyData"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!historyData?.signedIn"
        class="card empty-card"
      >
        <h2>{{ $t('s2.history.signin_title') }}</h2>
        <p>{{ $t('s2.history.signin_hint') }}</p>
        <p>
          <a
            class="btn primary"
            href="/auth/login?next=%2Fsplatoon2%3Ftab%3Dhistory"
          >{{ $t('nav.signin') }}</a>
        </p>
      </div>
      <div
        v-else-if="!historyData.switchLinked"
        class="card empty-card"
      >
        <h2>{{ $t('s2.history.unlinked_title') }}</h2>
        <p>{{ $t('s2.history.unlinked_hint') }}</p>
        <p>
          <a
            class="btn"
            href="https://openpak.org/account"
          >{{ $t('s2.shop.link_switch') }}</a>
        </p>
      </div>
      <div
        v-else-if="!historyData.available"
        class="card empty-card"
      >
        <h2>{{ $t('s2.nex_off') }}</h2>
        <p>{{ $t('s2.nex_off_hint') }}</p>
      </div>
      <div
        v-else-if="!historyData.entries.length"
        class="card empty-card"
      >
        <h2>{{ $t('s2.history.none') }}</h2>
        <p>{{ $t('s2.history.none_hint') }}</p>
      </div>
      <div v-else>
        <p class="lede">
          {{ $t('s2.history.rewards_note') }}
        </p>
        <div class="card s2-table-wrap">
          <table class="s2-table">
            <thead>
              <tr>
                <th>{{ $t('live.upload') }}</th>
                <th>{{ $t('titles.mode') }}</th>
                <th>{{ $t('s2.history.col_ref') }}</th>
                <th class="num">
                  {{ $t('s2.history.col_size') }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="entry in historyData.entries"
                :key="entry.id"
              >
                <td>{{ formatTime(entry.recorded_at) }}</td>
                <td><span class="badge">{{ historyKindLabel(entry.kind) }}</span></td>
                <td>{{ entry.data_id ? `#${entry.data_id}` : (entry.meta || historyKindLabel(entry.kind)) }}</td>
                <td class="num">
                  {{ formatBytes(entry.payload_bytes) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>
</template>
