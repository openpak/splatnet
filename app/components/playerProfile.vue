<script setup lang="ts">
import { usage } from '~~/shared/stats';
const { name, linked } = defineProps<{ name: string; linked: boolean }>();
const { t, te, locale } = useI18n();
const { data, error, pending, refresh } = await useFetch<Battle[]>('/api/history', { server: false, immediate: linked });
useLive(() => {
	if (linked) {
		void refresh();
	}
}, 60);
const categories = ['weapon', 'head', 'clothes', 'shoes'] as const;
const gear = ref<typeof categories[number]>('weapon');
const patterns = ['stripes', 'arrows', 'ink', 'zigzag'];
const pattern = ref('stripes');
const favorite = ref(0);
const storageKey = 'opensplat:tag';
onMounted(() => {
	try {
		const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
		if (patterns.includes(saved.pattern)) {
			pattern.value = saved.pattern;
		}
		if (Number.isInteger(saved.stage) && saved.stage >= 0 && saved.stage < 16) {
			favorite.value = saved.stage;
		}
	} catch { /* Storage is optional. */ }
});
watch([pattern, favorite], () => {
	try {
		localStorage.setItem(storageKey, JSON.stringify({ pattern: pattern.value, stage: favorite.value }));
	} catch { /* Private browsing can disable storage. */ }
});
const item = (id: number): string => gear.value === 'weapon' && te(`weapons.${id}`) ? t(`weapons.${id}`) : '#' + id;
</script>

<template>
  <div class="profile">
    <div class="tag-editor card">
      <div
        class="player-tag"
        :class="pattern"
      >
        <strong>{{ name }}</strong>
        <span>{{ t('stages.' + favorite) }}</span>
      </div>
      <div>
        <h2>{{ t('live.tag') }}</h2>
        <label>{{ t('tags.stock') }}
          <select v-model="pattern">
            <option
              v-for="p in patterns"
              :key="p"
              :value="p"
            >{{ t('tags.' + p) }}</option>
          </select>
        </label>
        <label>{{ t('live.stage') }}
          <select v-model="favorite">
            <option
              v-for="n in 16"
              :key="n"
              :value="n-1"
            >{{ t('stages.' + (n-1)) }}</option>
          </select>
        </label>
      </div>
    </div>
    <h2>{{ t('live.history') }}</h2>
    <p v-if="!linked">
      {{ t('friends.unlinked') }}
    </p>
    <p v-else-if="error">
      {{ t('live.error') }}
    </p>
    <p v-else-if="pending && !data">
      {{ t('loading') }}
    </p>
    <p v-else-if="!data?.length">
      {{ t('fest.judd_none') }}
    </p>
    <template v-else>
      <p>{{ data.length }} {{ t('fest.matches') }} · {{ data.filter(b => b.won).length }} {{ t('fest.wins') }} · {{ data.reduce((sum,b) => sum + b.paint, 0).toLocaleString(locale) }} {{ t('fest.paint') }}</p>
      <label>{{ t('live.equipment') }}
        <select v-model="gear"><option
          v-for="g in categories"
          :key="g"
          :value="g"
        >{{ t('live.' + g) }}</option></select>
      </label>
      <div class="stat-table">
        <table>
          <thead><tr><th>{{ t('live.' + gear) }}</th><th>{{ t('fest.matches') }}</th><th>{{ t('fest.wins') }}</th><th>{{ t('fest.paint') }}</th></tr></thead>
          <tbody>
            <tr
              v-for="row in usage(data,gear)"
              :key="row.id"
            >
              <td>{{ item(row.id) }}</td><td>{{ row.games }}</td><td>{{ row.wins }}</td><td>{{ row.paint }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="stat-table">
        <table>
          <thead><tr><th>{{ t('live.upload') }}</th><th>{{ t('fest.pick') }}</th><th>{{ t('live.result') }}</th><th>{{ t('live.level') }}</th><th>{{ t('live.rank') }}</th><th>{{ t('fest.kills') }}</th><th>{{ t('fest.paint') }}</th></tr></thead>
          <tbody>
            <tr
              v-for="(b,i) in data"
              :key="i"
            >
              <td>{{ new Date(b.uploaded).toLocaleString(locale) }}</td>
              <td>
                <NuxtLink :to="'/splatfest?id=' + b.festId">
                  #{{ b.festId }}
                </NuxtLink>
              </td>
              <td>{{ t(b.won ? 'live.win' : 'live.loss') }}</td><td>{{ b.level }}</td><td>{{ b.rank }}</td><td>{{ b.kills }}</td><td>{{ b.paint }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.tag-editor { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr)); gap:1.5rem; padding:1.25rem; align-items:center }
.player-tag { background-color:#103756; color:white; border-radius:14px; padding:2rem; display:grid; gap:.3rem; overflow-wrap:anywhere; text-shadow:0 1px 3px #081a29 }
.player-tag strong { font:800 1.8rem var(--font-ui) }
.stripes { background-image:repeating-linear-gradient(120deg,transparent 0 16px,#086563 16px 32px) }
.ink { background-image:radial-gradient(circle at 85% 50%,#00726d 0 20%,transparent 21%),radial-gradient(circle at 60% 8%,#21648b 0 9%,transparent 10%) }
.arrows { background-image:conic-gradient(from 45deg at 70% 50%,#075957 25%,#153253 0 75%,#19527d 0) }
.zigzag { background:linear-gradient(135deg,#502b74 25%,transparent 25%) 0 0/32px 32px,linear-gradient(225deg,#502b74 25%,transparent 25%) 0 0/32px 32px,#272457 }
label { display:flex; gap:.8rem; align-items:center; flex-wrap:wrap; margin:.6rem 0 }
select { font:inherit; border:1px solid var(--line); background:var(--raised); border-radius:8px; padding:.45rem; color:inherit; max-width:100% }
.stat-table { overflow:auto; margin:1rem 0; border-radius:12px; background:var(--raised) }
table { width:100%; text-align:left; border-collapse:collapse }
th,td { padding:.8rem; border-bottom:1px solid var(--line); white-space:nowrap }
</style>
