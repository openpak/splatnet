<script setup lang="ts">
import '~/assets/css/index.css';
import {
	isS3WindowActive,
	s3BossKey,
	s3ChartTitle,
	s3GearKindKey,
	s3RuleKeyFromName,
	s3WeaponLabel
} from '~~/shared/splatoon3';
import { s3CoopStageImage, s3StageImage } from '~~/shared/stageArt';
import type {
	S3CoopShift,
	S3FestsResponse,
	S3LeaderboardsResponse,
	S3ModeKind,
	S3ModeSlot,
	S3ScheduleResponse,
	S3ShopResponse,
	S3VSSlot
} from '~~/shared/types/splatoon3';

const { t, locale } = useI18n();

useHead({
	title: `${t('s3.title')} - OpenSplat`,
	meta: [{ name: 'description', content: t('s3.lede') }]
});

type S3Tab = 'rotations' | 'salmon' | 'challenges' | 'leaderboards' | 'splatfest' | 'shop';
const route = useRoute();
const validTabs: readonly S3Tab[] = ['rotations', 'salmon', 'challenges', 'leaderboards', 'splatfest', 'shop'];
const initialTab = validTabs.includes(route.query.tab as S3Tab) ? (route.query.tab as S3Tab) : 'rotations';
const tab = ref<S3Tab>(initialTab);

const tabs = computed<{ id: S3Tab; label: string }[]>(() => [
	{ id: 'rotations', label: t('s3.tabs.rotations') },
	{ id: 'salmon', label: t('s3.tabs.salmon') },
	{ id: 'challenges', label: t('s3.tabs.challenges') },
	{ id: 'leaderboards', label: t('s3.tabs.leaderboards') },
	{ id: 'splatfest', label: t('s3.tabs.splatfest') },
	{ id: 'shop', label: t('s3.tabs.shop') }
]);

const { data: schedule, pending: schedPending, refresh: refreshSchedule } = await useFetch<S3ScheduleResponse>('/api/s3/schedule', { server: true });
const { data: festData, pending: festPending, refresh: refreshFests } = await useFetch<S3FestsResponse>('/api/s3/fests', { server: true });
const { data: lbData, pending: lbPending, refresh: refreshLeaderboards } = await useFetch<S3LeaderboardsResponse>('/api/s3/leaderboards', { server: true });
const { data: shopData, pending: shopPending, refresh: refreshShop } = await useFetch<S3ShopResponse>('/api/s3/shop', { server: true });

const shopBusy = ref(false);
const shopMessage = ref('');
const shopError = ref('');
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
		if (shopSlotFilter.value !== 'all' && s3GearKindKey(it.gear_kind) !== shopSlotFilter.value) {
			return false;
		}
		if (!q) {
			return true;
		}
		return it.name.toLowerCase().includes(q) || skillName(it.main_skill).toLowerCase().includes(q);
	});
});

const visibleRewardsItems = computed(() => filteredRewardsItems.value.slice(0, shopLimit.value));

async function placeOrder(payload: { source: 'gesotown'; offer_id: string } | { source: 'rewards'; game_ref: string }) {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	const hadActive = Boolean(shopData.value?.gesotown?.order);
	try {
		const res = await $fetch<{ ok: boolean; gesotown?: S3GesoTownStatus }>('/api/s3/shop/order', { method: 'POST', body: payload });
		const queued = hadActive && Boolean(res?.gesotown?.queue?.length);
		shopMessage.value = queued ? t('s3.shop.queued_ok') : t('s3.shop.ordered_ok');
		await refreshShop();
	} catch (e: unknown) {
		const err = e as { data?: { statusMessage?: string }; statusMessage?: string };
		shopError.value = err?.data?.statusMessage || err?.statusMessage || t('s3.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

async function cancelOrder() {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	try {
		await $fetch('/api/s3/shop/order', { method: 'DELETE' });
		shopMessage.value = t('s3.shop.cancelled_ok');
		await refreshShop();
	} catch {
		shopError.value = t('s3.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

async function removeQueuedOrder(index: number) {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	try {
		await $fetch(`/api/s3/shop/order?index=${index}`, { method: 'DELETE' });
		shopMessage.value = t('s3.shop.queue_removed_ok');
		await refreshShop();
	} catch {
		shopError.value = t('s3.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

async function clearQueuedOrders() {
	shopBusy.value = true;
	shopMessage.value = '';
	shopError.value = '';
	try {
		await $fetch('/api/s3/shop/order?scope=queue', { method: 'DELETE' });
		shopMessage.value = t('s3.shop.queue_cleared_ok');
		await refreshShop();
	} catch {
		shopError.value = t('s3.shop.order_err');
	} finally {
		shopBusy.value = false;
	}
}

const orderDisplayLabel = (ord: S3GesoTownOrder): string => {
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
	const s3Key = `s3.skills.${id}`;
	const s3Val = t(s3Key);
	return s3Val === s3Key ? `#${id}` : s3Val;
};

const gearKindLabel = (kind: number): string => t(`live.${s3GearKindKey(kind)}`);

useLive(() => {
	void refreshSchedule();
	if (tab.value === 'splatfest') {
		void refreshFests();
	} else if (tab.value === 'leaderboards') {
		void refreshLeaderboards();
	} else if (tab.value === 'shop') {
		void refreshShop();
	}
}, 60);

watch(tab, (value) => {
	if (value === 'splatfest') {
		void refreshFests();
	} else if (value === 'leaderboards') {
		void refreshLeaderboards();
	} else if (value === 'shop') {
		void refreshShop();
	}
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
	const key = `s3_stages.${id}`;
	const translated = t(key);
	return translated === key ? `#${id}` : translated;
};

const coopStageName = (id: number): string => {
	const key = `s3_coop_stages.${id}`;
	const translated = t(key);
	return translated === key ? `#${id}` : translated;
};

const bossName = (boss: string): string => {
	const key = `s3_bosses.${s3BossKey(boss)}`;
	const translated = t(key);
	return translated === key ? boss : translated;
};

const modeName = (ruleName: string): string => {
	const key = `modes.${s3RuleKeyFromName(ruleName)}`;
	const translated = t(key);
	return translated === key ? ruleName : translated;
};

const kindLabel = (kind: S3ModeKind): string => {
	switch (kind) {
		case 'regular':
			return t('titles.regular');
		case 'bankara_series':
			return t('s3.mode_series');
		case 'bankara_open':
			return t('s3.mode_open');
		case 'x':
			return t('s3.mode_x');
		default:
			return t('s3.mode_challenge');
	}
};

const coopKindLabel = (kind: S3CoopShift['kind']): string => {
	if (kind === 'big_run') {
		return t('s3.coop_big_run');
	}
	if (kind === 'eggstra_work') {
		return t('s3.coop_eggstra');
	}
	return t('s3.coop_normal');
};

const visibleModes = (slot: S3VSSlot): S3ModeSlot[] => slot.modes.filter(m => m.kind !== 'league');
const formatNum = (n: number): string => n.toLocaleString(locale.value);
</script>

<template>
  <div class="wrap page">
    <div class="relay-intro">
      <p class="eyebrow">
        Nintendo Switch
      </p>
      <h1>{{ $t('s3.title') }}</h1>
      <p class="lede">
        {{ $t('s3.lede') }}
      </p>
    </div>

    <div
      class="tabs"
      role="tablist"
    >
      <button
        v-for="item in tabs"
        :id="`s3-tab-${item.id}`"
        :key="item.id"
        role="tab"
        class="tab"
        :class="{ active: tab === item.id }"
        :aria-selected="tab === item.id"
        :aria-controls="`s3-panel-${item.id}`"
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
      id="s3-panel-rotations"
      role="tabpanel"
      aria-labelledby="s3-tab-rotations"
    >
      <p
        v-if="schedPending && !schedule"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!schedule?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s3.off') }}</h2>
        <p>{{ $t('s3.off_hint') }}</p>
      </div>
      <div
        v-else-if="!schedule.vs.length"
        class="card empty-card"
      >
        <h2>{{ $t('page.stages_none') }}</h2>
        <p>{{ $t('page.stages_hint') }}</p>
      </div>
      <div v-else>
        <section
          v-for="slot in schedule.vs"
          :key="slot.start"
          class="phase"
        >
          <h2>
            <span
              v-if="isS3WindowActive(slot.start, slot.end)"
              class="badge ok"
            >{{ $t('page.now') }}</span>
            {{ formatShortTime(slot.start) }} {{ $t('page.until') }} {{ formatShortTime(slot.end) }}
          </h2>
          <div
            class="s2-grid"
            :class="{ 's2-grid-even': visibleModes(slot).length === 4 }"
          >
            <article
              v-for="m in visibleModes(slot)"
              :key="m.kind"
              class="card s2-mode-card"
            >
              <h3>{{ kindLabel(m.kind) }}</h3>
              <p class="s2-rule">
                {{ modeName(m.rule_name) }}
              </p>
              <ul class="s2-stage-cards">
                <li
                  v-for="id in m.stages"
                  :key="id"
                >
                  <figure class="s2-stage-card">
                    <div class="stage-media">
                      <img
                        :src="s3StageImage(id)"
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
      id="s3-panel-salmon"
      role="tabpanel"
      aria-labelledby="s3-tab-salmon"
    >
      <p
        v-if="schedPending && !schedule"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!schedule?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s3.off') }}</h2>
        <p>{{ $t('s3.off_hint') }}</p>
      </div>
      <div
        v-else-if="!schedule.coop.length"
        class="card empty-card"
      >
        <h2>{{ $t('s2.salmon_none') }}</h2>
        <p>{{ $t('s2.salmon_none_hint') }}</p>
      </div>
      <div
        v-else
        class="s2-stack"
      >
        <article
          v-for="shift in schedule.coop"
          :key="`${shift.kind}-${shift.shift_id}-${shift.start}`"
          class="card s2-shift-card s2-has-hero"
        >
          <div class="s2-stage-hero">
            <img
              :src="s3CoopStageImage(shift.stage)"
              :alt="coopStageName(shift.stage)"
              loading="lazy"
            >
          </div>
          <div class="s2-hero-body">
            <div class="s2-shift-head">
              <div>
                <h2>{{ shift.title || coopStageName(shift.stage) }}</h2>
                <p class="s2-meta">
                  {{ coopKindLabel(shift.kind) }} · {{ coopStageName(shift.stage) }} · {{ bossName(shift.boss) }}
                </p>
                <p class="s2-meta">
                  {{ formatTime(shift.start) }} {{ $t('page.until') }} {{ formatTime(shift.end) }}
                </p>
              </div>
              <span
                v-if="isS3WindowActive(shift.start, shift.end)"
                class="badge ok"
              >{{ $t('s2.open_now') }}</span>
            </div>
            <ul class="s2-weapon-list">
              <li
                v-for="(w, idx) in shift.main_weapons"
                :key="`${shift.shift_id}-${idx}`"
                class="s2-weapon-pill"
              >
                {{ w < 0 ? $t('s2.random_weapon') : s3WeaponLabel(w) }}
              </li>
            </ul>
            <p
              v-if="shift.gold_border || shift.silver_border || shift.bronze_border"
              class="s2-meta"
            >
              {{ $t('s3.borders', { gold: shift.gold_border ?? 0, silver: shift.silver_border ?? 0, bronze: shift.bronze_border ?? 0 }) }}
            </p>
          </div>
        </article>
      </div>
    </section>

    <section
      v-show="tab === 'challenges'"
      id="s3-panel-challenges"
      role="tabpanel"
      aria-labelledby="s3-tab-challenges"
    >
      <p
        v-if="schedPending && !schedule"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!schedule?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s3.off') }}</h2>
        <p>{{ $t('s3.off_hint') }}</p>
      </div>
      <div
        v-else-if="!schedule.challenges.length"
        class="card empty-card"
      >
        <h2>{{ $t('s3.challenges_none') }}</h2>
        <p>{{ $t('s3.challenges_none_hint') }}</p>
      </div>
      <div
        v-else
        class="s2-stack"
      >
        <article
          v-for="ch in schedule.challenges"
          :key="ch.id"
          class="card s2-shift-card"
        >
          <div class="s2-shift-head">
            <div>
              <h2>{{ ch.title || ch.event_type_id }}</h2>
              <p class="s2-meta">
                {{ modeName(ch.rule_name) }} · {{ ch.stages.map(stageName).join(' / ') }}
              </p>
            </div>
            <span
              v-if="isS3WindowActive(ch.start, ch.end)"
              class="badge ok"
            >{{ $t('s2.open_now') }}</span>
          </div>
          <ul
            v-if="ch.stages.length"
            class="s2-stage-cards s2-stage-strip"
          >
            <li
              v-for="id in ch.stages"
              :key="id"
            >
              <figure class="s2-stage-card">
                <div class="stage-media">
                  <img
                    :src="s3StageImage(id)"
                    :alt="stageName(id)"
                    loading="lazy"
                  >
                </div>
                <figcaption>{{ stageName(id) }}</figcaption>
              </figure>
            </li>
          </ul>
          <ul class="s2-stage-list">
            <li
              v-for="sl in ch.slots"
              :key="sl.start"
            >
              {{ formatTime(sl.start) }} {{ $t('page.until') }} {{ formatTime(sl.end) }}
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section
      v-show="tab === 'leaderboards'"
      id="s3-panel-leaderboards"
      role="tabpanel"
      aria-labelledby="s3-tab-leaderboards"
    >
      <p
        v-if="lbPending && !lbData"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!lbData?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s3.off') }}</h2>
        <p>{{ $t('s3.off_hint') }}</p>
      </div>
      <div
        v-else-if="!lbData.charts.length && !lbData.globalCounters.length"
        class="card empty-card"
      >
        <h2>{{ $t('s3.leaderboards_none') }}</h2>
        <p>{{ $t('s3.leaderboards_none_hint') }}</p>
      </div>
      <div
        v-else
        class="s2-stack"
      >
        <article
          v-for="gc in lbData.globalCounters"
          :key="gc.season"
          class="card s2-shift-card"
        >
          <h2>{{ s3ChartTitle(gc.season) }}</h2>
          <p class="s2-meta">
            {{ $t('s3.global_counter_line', { count: formatNum(gc.count), holders: formatNum(gc.holder_count) }) }}
          </p>
        </article>
        <article
          v-for="chart in lbData.charts"
          :key="chart.chart"
          class="card s2-board-card"
        >
          <h2>{{ s3ChartTitle(chart.chart) }}</h2>
          <div class="s2-table-wrap">
            <table class="s2-table">
              <thead>
                <tr>
                  <th>{{ $t('s2.col_rank') }}</th>
                  <th>{{ $t('s2.col_player') }}</th>
                  <th>{{ $t('s3.col_score') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in chart.top"
                  :key="`${chart.chart}-${row.rank}`"
                >
                  <td>#{{ row.tied_rank }}</td>
                  <td>{{ row.nickname || `#${row.rank}` }}</td>
                  <td><strong>{{ formatNum(row.score) }}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>

    <section
      v-show="tab === 'splatfest'"
      id="s3-panel-splatfest"
      role="tabpanel"
      aria-labelledby="s3-tab-splatfest"
    >
      <p
        v-if="festPending && !festData"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!festData?.available"
        class="card empty-card"
      >
        <h2>{{ $t('s3.off') }}</h2>
        <p>{{ $t('s3.off_hint') }}</p>
      </div>
      <div
        v-else-if="!festData.fests.length"
        class="card empty-card"
      >
        <h2>{{ $t('fest.none') }}</h2>
        <p>{{ $t('fest.none_hint') }}</p>
      </div>
      <div
        v-else
        class="s2-stack"
      >
        <article
          v-for="fest in festData.fests"
          :key="fest.id"
          class="card s2-board-card"
        >
          <div class="s2-shift-head">
            <div>
              <h2>{{ $t('fest.fest_n', { id: fest.id }) }}</h2>
              <p class="s2-meta">
                {{ fest.state }} · {{ $t('fest.matches') }}: {{ formatNum(fest.matches) }}
              </p>
            </div>
            <span
              v-if="fest.leader"
              class="badge ok"
            >{{ $t('fest.leading') }}: {{ fest.leader }}</span>
          </div>
          <div class="s2-grid">
            <div
              v-for="team in fest.teams"
              :key="team"
              class="s2-mode-card"
            >
              <h3>{{ team }}</h3>
              <p class="s2-meta">
                {{ $t('fest.votes') }}: <strong>{{ formatNum(fest.entries_per_team[team] ?? 0) }}</strong>
              </p>
              <p class="s2-meta">
                {{ $t('fest.matches') }}: <strong>{{ formatNum(fest.team_matches?.[team] ?? 0) }}</strong> ·
                {{ $t('fest.wins') }}: <strong>{{ formatNum(fest.team_wins?.[team] ?? 0) }}</strong>
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section
      v-show="tab === 'shop'"
      id="s3-panel-shop"
      role="tabpanel"
      aria-labelledby="s3-tab-shop"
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
            <h2>{{ $t('s3.shop.title') }}</h2>
            <p class="lede">
              {{ $t('s3.shop.lede') }}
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
              href="/auth/login?next=%2Fsplatoon3%3Ftab%3Dshop"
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
          v-else-if="shopData.signedIn && shopData.switchLinked && !shopData.nplnAvailable"
          class="card s2-msg err"
          role="alert"
        >
          {{ $t('s3.shop.unavailable_notice') }}
        </p>

        <article
          v-if="shopData.gesotown?.order"
          class="card s2-pending"
        >
          <div>
            <span class="badge ok">{{ $t('s2.shop.pending_badge') }}</span>
            <h3>{{ orderDisplayLabel(shopData.gesotown.order) }}</h3>
            <p>
              {{ gearKindLabel(shopData.gesotown.order.gear_kind) }} · {{ skillName(shopData.gesotown.order.main_skill) }} ·
              {{ shopData.gesotown.order.price <= 1 ? $t('s3.shop.rewards_pickup_price') : $t('s2.shop.cash_price', { price: formatNum(shopData.gesotown.order.price) }) }}
            </p>
            <p class="empty">
              {{ $t('s3.shop.pickup_hint') }}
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
          v-if="shopData.gesotown?.queue?.length"
          class="card s3-queue"
        >
          <div class="s3-queue-head">
            <div>
              <h3>{{ $t('s3.shop.queue_title', { count: formatNum(shopData.gesotown.queue.length) }) }}</h3>
              <p class="empty">
                {{ $t('s3.shop.queue_hint') }}
              </p>
            </div>
            <button
              v-if="shopData.gesotown.queue.length > 1"
              class="btn"
              :disabled="shopBusy"
              @click="clearQueuedOrders"
            >
              {{ $t('s3.shop.clear_queue') }}
            </button>
          </div>
          <ol class="s3-queue-list">
            <li
              v-for="(queued, idx) in shopData.gesotown.queue"
              :key="`${queued.item_id || queued.gear_id}-${idx}`"
              class="s3-queue-row"
            >
              <div>
                <strong>#{{ idx + 1 }} · {{ orderDisplayLabel(queued) }}</strong>
                <p class="empty">
                  {{ gearKindLabel(queued.gear_kind) }} · {{ skillName(queued.main_skill) }} ·
                  {{ queued.price <= 1 ? $t('s3.shop.rewards_pickup_price') : $t('s2.shop.cash_price', { price: formatNum(queued.price) }) }}
                </p>
              </div>
              <button
                class="btn"
                :disabled="shopBusy"
                @click="removeQueuedOrder(idx)"
              >
                {{ $t('s3.shop.remove_queue') }}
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
            {{ $t('s3.shop.rewards_hint') }}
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
                  :disabled="shopBusy || !shopData.signedIn || !shopData.switchLinked || !shopData.nplnAvailable"
                  @click="placeOrder({ source: 'rewards', game_ref: item.game_ref })"
                >
                  {{ item.owned ? $t('s3.shop.send_murch') : $t('s3.shop.redeem_order') }}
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
          <h2>{{ $t('s3.shop.drops_title') }}</h2>
          <p class="lede">
            {{ $t('s3.shop.drops_hint') }}
          </p>
          <div class="s2-grid">
            <article
              v-for="offer in shopData.offers"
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
                :disabled="shopBusy || !shopData.signedIn || !shopData.switchLinked || !shopData.nplnAvailable"
                @click="placeOrder({ source: 'gesotown', offer_id: offer.offer_id })"
              >
                {{ $t('s3.shop.order_murch') }}
              </button>
            </article>
          </div>
        </section>
      </template>
    </section>
  </div>
</template>
