<script setup lang="ts">
import '~/assets/css/index.css';

const { t, locale } = useI18n();

useHead({
	title: t('meta.title'),
	meta: [
		{ name: 'description', content: t('page.lede') }
	]
});

const { data: stages, pending: stagesPending, error: stagesError, refresh: refreshStages } = await useFetch<Settings>('/api/stages', { server: true });
const { data: matches, pending: matchesPending, error: matchesError, refresh: refreshMatches } = await useFetch('/api/matches', { server: true });
const { data: session } = await useSession();
const { data: friends, error: friendsError, refresh: refreshFriends } = await useFetch<FriendsResponse>('/api/friends', {
	key: 'friends',
	server: false, // never hold the page up on the friends service
	headers: useRequestHeaders(['cookie']),
	immediate: !!session.value?.signedIn
});

type Tab = 'regular' | 'ranked' | 'gatherings' | 'friends' | 'profile';
const route = useRoute();
const tab = ref<Tab>(route.query.tab === 'friends' && session.value?.signedIn ? 'friends' : 'regular');
const tabs = computed<{ id: Tab; label: string }[]>(() => {
	const list: { id: Tab; label: string }[] = [
		{ id: 'regular', label: t('titles.regular') },
		{ id: 'ranked', label: t('titles.ranked') },
		{ id: 'gatherings', label: t('titles.gatherings') }
	];
	if (session.value?.signedIn) {
		list.push({ id: 'friends', label: t('titles.friends') }, { id: 'profile', label: t('live.profile') });
	}
	return list;
});

useLive(() => {
	void refreshStages();
	if (tab.value === 'gatherings') {
		void refreshMatches();
	}
	if (tab.value === 'friends') {
		void refreshFriends();
	}
});
watch(tab, (value) => {
	if (value === 'gatherings') {
		void refreshMatches();
	}
	if (value === 'friends') {
		void refreshFriends();
	}
});

const time = (d: Date): string => d.toLocaleString(locale.value, { weekday: 'short', hour: 'numeric', minute: '2-digit' });

function span(phase: Phase): string {
	const start = new Date(phase.Date);
	const end = new Date(start.getTime() + Number(phase.Time) * 3600 * 1000);
	return `${time(start)} ${t('page.until')} ${time(end)}`;
}

function isNow(phase: Phase): boolean {
	const start = Date.parse(phase.Date);
	return start <= Date.now() && Date.now() < start + Number(phase.Time) * 3600000;
}

const hasStages = computed(() => !!stages.value?.Phases?.length);
</script>

<template>
  <div class="wrap page">
    <div class="relay-intro">
      <h1>OpenSplat</h1>
      <p class="lede">
        {{ $t('page.lede') }}
      </p>
    </div>

    <div
      class="tabs"
      role="tablist"
    >
      <button
        v-for="item in tabs"
        :id="`tab-${item.id}`"
        :key="item.id"
        role="tab"
        class="tab"
        :class="{ active: tab === item.id }"
        :aria-selected="tab === item.id"
        :aria-controls="`panel-${item.id}`"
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
      v-for="mode in (['regular', 'ranked'] as const)"
      v-show="tab === mode"
      :id="`panel-${mode}`"
      :key="mode"
      role="tabpanel"
      :aria-labelledby="`tab-${mode}`"
    >
      <p
        v-if="stagesError"
        class="card empty-card"
      >
        {{ t('live.error') }}
      </p>
      <p
        v-else-if="stagesPending && !stages"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!hasStages"
        class="card empty-card"
      >
        <h2>{{ $t('page.stages_none') }}</h2>
        <p>{{ $t('page.stages_hint') }}</p>
      </div>
      <div
        v-for="(phase, index) in stages?.Phases ?? []"
        :key="String(phase.Date)"
        class="phase"
      >
        <h2>
          <span
            v-if="index === 0 && isNow(phase)"
            class="badge ok"
          >{{ $t('page.now') }}</span>
          <span
            v-else-if="index <= 1"
            class="badge"
          >{{ $t('page.next') }}</span>
          {{ span(phase) }}
        </h2>
        <div class="stages">
          <Polaroid
            v-for="stage in (mode === 'regular' ? phase.RegularStages : phase.GachiStages)"
            :key="stage.MapID"
            :map-id="stage.MapID"
            :game-mode="mode === 'regular' ? phase.RegularRule : phase.GachiRule"
          />
        </div>
      </div>
    </section>

    <section
      v-show="tab === 'gatherings'"
      id="panel-gatherings"
      role="tabpanel"
      aria-labelledby="tab-gatherings"
    >
      <p
        v-if="matchesError"
        class="card empty-card"
      >
        {{ t('live.error') }}
      </p>
      <p
        v-else-if="matchesPending && !matches"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <div
        v-else-if="!matches || matches.length === 0"
        class="card empty-card"
      >
        <h2>{{ $t('matches.none') }}</h2>
      </div>
      <div class="matches">
        <Poster
          v-for="match in matches ?? []"
          :id="match.id"
          :key="match.id"
          :game-mode="Number(match.game_mode)"
          :players="match.participants"
          :capacity="match.capacity"
          :stages="stages?.Phases"
        />
      </div>
    </section>

    <section
      v-if="session?.signedIn"
      v-show="tab === 'friends'"
      id="panel-friends"
      role="tabpanel"
      aria-labelledby="tab-friends"
    >
      <p
        v-if="friendsError"
        class="card empty-card"
      >
        {{ $t('friends.error') }}
      </p>
      <p
        v-else-if="!session.linked"
        class="card empty-card"
      >
        {{ $t('friends.unlinked') }}
        <a href="https://openpak.org/link">{{ $t('friends.link') }}</a>
      </p>
      <p
        v-else-if="!friends"
        class="empty"
      >
        {{ $t('loading') }}
      </p>
      <p
        v-else-if="!friends?.friends.length"
        class="card empty-card"
      >
        {{ $t('friends.none') }}
      </p>
      <ul
        v-else
        class="roster friends"
      >
        <li
          v-for="friend in friends.friends"
          :key="friend.pid"
        >
          {{ friend.name }}
          <span
            v-if="friend.gathering"
            class="badge ok"
          >{{ t('matches.gathering') }} #{{ friend.gathering }}</span>
          <span
            v-else-if="friend.online !== null"
            class="badge"
            :class="{ ok: friend.online }"
          >{{ t(friend.online ? 'live.online' : 'live.offline') }}</span>
        </li>
      </ul>
    </section>
    <section
      v-if="session?.signedIn && tab === 'profile'"
      id="panel-profile"
      role="tabpanel"
      aria-labelledby="tab-profile"
    >
      <PlayerProfile
        :name="session.name"
        :linked="session.linked"
      />
    </section>
  </div>
</template>
