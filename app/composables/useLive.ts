export function useLive(refresh: () => void, seconds = 30): void {
	let timer: ReturnType<typeof setInterval>;
	const update = (): void => {
		if (!document.hidden) {
			refresh();
		}
	};
	onMounted(() => {
		timer = setInterval(update, seconds * 1000);
		document.addEventListener('visibilitychange', update);
	});
	onUnmounted(() => {
		clearInterval(timer);
		document.removeEventListener('visibilitychange', update);
	});
}
