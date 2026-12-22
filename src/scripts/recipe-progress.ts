// Enhance the existing lists so the full recipe still works without JavaScript.
function checklist(section: string, selector: string, onChange?: () => void) {
	const root = document.querySelector<HTMLElement>(section)!;
	const key = `family-recipes:progress:${location.pathname}:${section}`;
	let saved = '';
	try { saved = sessionStorage.getItem(key) ?? ''; } catch { /* Storage is optional. */ }

	const items = Array.from(root.querySelectorAll(selector), (row, index) => {
		const label = document.createElement('label');
		label.className = 'recipe-check';
		const input = document.createElement('input');
		input.type = 'checkbox';
		input.autocomplete = 'off';
		input.checked = saved[index] === '1';
		const text = document.createElement('span');
		text.append(...row.childNodes);
		label.append(input, text);
		row.append(label);
		return { input, text };
	});

	const heading = root.querySelector('h2')!;
	const bar = document.createElement('div');
	bar.className = 'checklist-heading';
	const reset = document.createElement('button');
	reset.type = 'button';
	reset.className = 'text-button';
	reset.textContent = 'Reset';
	reset.setAttribute('aria-label', section === '.ingredients' ? 'Reset ingredients' : 'Reset steps');
	heading.before(bar);
	bar.append(heading, reset);

	function update() {
		onChange?.();
		reset.disabled = !items.some(({ input }) => input.checked);
		try {
			if (reset.disabled) sessionStorage.removeItem(key);
			else sessionStorage.setItem(key, items.map(({ input }) => input.checked ? '1' : '0').join(''));
		} catch { /* Checkmarks still work on this page. */ }
	}
	root.addEventListener('change', update);
	reset.addEventListener('click', () => {
		for (const { input } of items) input.checked = false;
		update();
	});
	reset.disabled = !items.some(({ input }) => input.checked);
	return items;
}

checklist('.ingredients', 'ul > li');
// Resume after a quick look at the ingredients. Direct edits to the list
// instead start the guide at the first remaining step.
let current = -1;
const steps = checklist('.method', 'ol > li', () => {
	if (!dialog.open) current = -1;
});
const start = document.querySelector<HTMLButtonElement>('#start-guide')!;
const dialog = document.querySelector<HTMLDialogElement>('#step-guide')!;
const reading = dialog.querySelector<HTMLElement>('.reading')!;
const instruction = dialog.querySelector('.instruction')!;
const progress = dialog.querySelector('progress')!;
const complete = dialog.querySelector('input')!;
const previous = dialog.querySelector<HTMLButtonElement>('#previous-step')!;
const next = dialog.querySelector<HTMLButtonElement>('#next-step')!;

function showStep(index: number) {
	if (index < 0 || index >= steps.length) return;
	current = index;
	const step = steps[index];
	reading.querySelector('.eyebrow')!.textContent = `Step ${index + 1} of ${steps.length}`;
	progress.value = index + 1;
	// Copy the rendered step, including its current batch amounts and emphasis.
	instruction.replaceChildren(step.text.cloneNode(true));
	reading.scrollTop = 0;
	complete.checked = step.input.checked;
	previous.disabled = index === 0;
	const last = index === steps.length - 1;
	next.querySelector('span')!.textContent = last ? 'Close' : 'Next';
	next.querySelector('svg')!.style.display = last ? 'none' : '';
}

function advance() {
	if (current === steps.length - 1) {
		current = -1;
		dialog.close();
	} else showStep(current + 1);
}

start.hidden = !steps.length;
progress.max = steps.length;
start.addEventListener('click', () => {
	showStep(current >= 0 ? current : Math.max(0, steps.findIndex(({ input }) => !input.checked)));
	dialog.showModal();
});
dialog.querySelector('.icon-button')!.addEventListener('click', () => dialog.close());
complete.addEventListener('change', () => {
	const { input } = steps[current];
	input.checked = complete.checked;
	input.dispatchEvent(new Event('change', { bubbles: true }));
	if (complete.checked) advance();
});
previous.addEventListener('click', () => showStep(current - 1));
next.addEventListener('click', advance);
dialog.addEventListener('keydown', (event) => {
	if (event.key === 'ArrowLeft') showStep(current - 1);
	if (event.key === 'ArrowRight') showStep(current + 1);
});

let touch: Touch | undefined;
reading.addEventListener('touchstart', (event) => {
	touch = event.touches.length === 1 ? event.touches[0] : undefined;
});
reading.addEventListener('touchend', (event) => {
	if (!touch) return;
	const end = event.changedTouches[0];
	const dx = end.clientX - touch.clientX;
	const dy = end.clientY - touch.clientY;
	touch = undefined;
	if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) showStep(current + (dx < 0 ? 1 : -1));
});
