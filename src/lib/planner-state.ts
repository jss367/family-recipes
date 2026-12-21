export interface PlannerState {
	pantry: string;
	menu: string[];
	batches: Record<string, number>;
	checked: string[];
}

const storageKey = 'family-recipes:planner:v1';
const emptyState = (): PlannerState => ({ pantry: '', menu: [], batches: {}, checked: [] });

export function readState(): PlannerState {
	try {
		const state: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
		if (!state || typeof state !== 'object') return emptyState();
		const raw = state as Partial<PlannerState>;
		const menu = Array.isArray(raw.menu) ? [...new Set(raw.menu.filter((id): id is string => typeof id === 'string'))] : [];
		const batches: Record<string, number> = {};
		for (const id of menu) {
			const factor = raw.batches?.[id];
			if (factor === 0.5 || factor === 2 || factor === 3) batches[id] = factor;
		}
		return {
			pantry: typeof raw.pantry === 'string' ? raw.pantry : '',
			menu, batches,
			checked: Array.isArray(raw.checked) ? raw.checked.filter((id): id is string => typeof id === 'string') : [],
		};
	} catch { return emptyState(); }
}

export let state = readState();

export function saveState(): void {
	for (const id of Object.keys(state.batches)) {
		if (!state.menu.includes(id) || state.batches[id] === 1) delete state.batches[id];
	}
	let saved = true;
	try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { saved = false; }
	document.querySelectorAll('[data-storage-note]').forEach((note) => {
		note.textContent = saved ? 'Saved in this browser.' : 'Browser storage is unavailable. Keep this page open to keep your plan.';
	});
	window.dispatchEvent(new Event('planner-change'));
}

window.addEventListener('storage', (event) => {
	if (event.key === storageKey || event.key === null) {
		state = readState();
		window.dispatchEvent(new Event('planner-change'));
	}
});

// Back navigation can restore a cached page after the plan changed on another page.
window.addEventListener('pageshow', (event) => {
	if (event.persisted) {
		state = readState();
		window.dispatchEvent(new Event('planner-change'));
	}
});
