// Keep recipe units, ranges and package sizes intact. Grocery totals use different units.
const number = String.raw`(?:\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)`;
const measure = new RegExp(
	String.raw`^(?:(?:scant|about|generous|up to) )?${number}(?: to ${number})?(?:-inch piece| (?:\([^)]+\) )?(?:cans?|blocks?|packets?)| (?:small |large |medium )?(?:garlic )?(?:heads?|pieces?|cloves?|stalks?|fillets?|sticks?|blocks?|slices?|sheets?|sprigs?|scoops?|handfuls?|pinches|pinch|strips?|bunches|bunch)| (?:packed |heaping )?(?:cups?|teaspoons?|tablespoons?|tsp|tbsp|ounces?|grams?|oz|lb)|g| (?:small|large|medium))?\b`, 'i'
);
const plural: Record<string, string> = {
	box: 'boxes', tube: 'tubes', package: 'packages', chili: 'chilies', chile: 'chiles',
	jalapeño: 'jalapeños', crust: 'crusts', pound: 'pounds', serving: 'servings',
	egg: 'eggs', onion: 'onions', pepper: 'peppers', potato: 'potatoes', cucumber: 'cucumbers',
	apple: 'apples', shallot: 'shallots', avocado: 'avocados', pod: 'pods', banana: 'bananas', carrot: 'carrots',
	cup: 'cups', teaspoon: 'teaspoons', tablespoon: 'tablespoons', ounce: 'ounces', gram: 'grams',
	packet: 'packets', can: 'cans', head: 'heads', piece: 'pieces', clove: 'cloves', stalk: 'stalks', fillet: 'fillets',
	stick: 'sticks', block: 'blocks', slice: 'slices', sheet: 'sheets', sprig: 'sprigs', scoop: 'scoops',
	handful: 'handfuls', pinch: 'pinches', bunch: 'bunches', leaf: 'leaves', lime: 'limes', lemon: 'lemons',
};

const singular = Object.fromEntries(Object.entries(plural).map(([one, many]) => [many, one]));

function multiply(raw: string, factor: number) {
	if (raw.includes('.')) return String(Number((Number(raw) * factor).toFixed(4)));
	const parts = raw.split(' ');
	const [n, denominator = 1] = parts.pop()!.split('/').map(Number);
	// Halve by doubling the denominator so all reduction uses integers.
	const d = factor === 0.5 ? denominator * 2 : denominator;
	const total = (Number(parts[0] ?? 0) * denominator + n) * (factor === 0.5 ? 1 : factor);
	const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
	const divisor = gcd(total, d);
	const whole = Math.floor(total / d);
	return total % d ? `${whole ? whole + ' ' : ''}${total % d / divisor}/${d / divisor}` : String(whole);
}

// A recipe line can include both scalable amounts and fixed details (package weights,
// slice thickness, soaking time). Only scale numbers in quantity positions.
const quantity = new RegExp(String.raw`\b(${number})(?: to (${number}))?`, 'gi');
const modifiers = /^( (?:\([^)]+\) |(?:packed|large|small|medium|garlic|heaping|cinnamon|yellow|red|green|ripe|extra-large|frozen|Japanese|black cardamom|bell|serrano|sweet|skin-on salmon|celery|bay|chipotle|dried|chile|Fresno|prepared \d+-inch graham cracker) )*)([a-zñ]+)\b/i;

function isQuantity(before: string, after: string) {
	if (!before) return true;
	if (/^ (?:oz each|inches long|hours)|^%/.test(after)) return false;
	if (/\b(?:plus|or|about|from|of|generous|scant|up to|at least|reserve|zest and) $|\+ $|cups?\/$/i.test(before)) return true;
	// Alternate metric measures and portions of a divided ingredient.
	return /\($/.test(before) && /^ (?:g\)|mL\)|heaping )/.test(after)
		|| /, $/.test(before) && /^ teaspoon for/.test(after);
}

export function scaleText(text: string, factor: number): string {
	if (factor === 1 || text.includes('per serving')) return text;
	let result = '';
	let cursor = 0;
	for (const match of text.matchAll(quantity)) {
		const [raw, first, last] = match;
		const end = match.index + raw.length;
		const rest = text.slice(end);
		if (match.index < cursor || !isQuantity(text.slice(0, match.index), rest)) continue;
		const upper = multiply(last ?? first, factor);
		result += text.slice(cursor, match.index);
		result += last ? multiply(first, factor) + ' to ' + upper : upper;
		cursor = end;
		const unit = rest.match(modifiers);
		const forms = /^(?:1|\d+\/\d+)$/.test(upper) ? singular : plural;
		if (unit && forms[unit[2]]) {
			result += unit[1] + forms[unit[2]];
			cursor += unit[0].length;
		}
	}
	return (result + text.slice(cursor))
		.replace(/^(\d+ cans, [\d.]+ oz)$/, '$1 each')
		.replace(/^1 (can|block), ([\d.]+ oz) each$/, '1 $1, $2')
		.replace(/^1\/2 can, ([\d.]+) oz$/, (_, size) => `1/2 of ${size === '8' ? 'an' : 'a'} ${size}-oz can`)
		.replace(/\bone (\d+ oz )?(can|box|tube|package)\b/g, (_, size = '', unit) =>
			factor === 0.5 ? `1/2 ${size ? 'of a ' + size : ''}${unit}` : `${factor} ${size}${plural[unit]}`);
}

export function ingredientAmount(line: string): string {
	const juice = line.match(/^Juice of (.+)/);
	if (juice) return juice[1];
	const amount = line.match(measure)?.[0];
	if (!amount) return '';
	const extra = line.slice(amount.length).match(/^ plus (\d+ (?:tablespoons?|teaspoons?))/);
	let label = amount + (extra?.[0] ?? '');
	if (/garlic cloves?/.test(label)) label = label.replace('garlic ', '');
	if (/^\d+ skin-on salmon/.test(line)) label += ' fillets';
	if (/^\d+ celery stalks/.test(line)) label += ' stalks';
	if (/^\d+ to \d+ saffron strands/.test(line)) label += ' strands';
	if (/^\d+(?:\.\d+)? .*?, one can/.test(line)) label = `1 (${label}) can`;
	const canSize = line.match(/^1 can \(([^)]+)\)/);
	if (canSize) label = `1 (${canSize[1]}) can`;
	if (/^\d+ (?:to \d+ )?(?:fresh mint|kale) leaves/.test(line)) label += ' leaves';
	if (/^\d+ black cardamom pod/.test(line)) label += ' pod';
	return label.replace(/^1 \(([^)]+)\) can$/, '1 can, $1')
		.replace(/^(\d+) \(([^)]+)\) (cans?|blocks?)$/, '$1 $3, $2 each')
		.replace(/tablespoons?/g, 'tbsp').replace(/teaspoons?/g, 'tsp')
		.replace(/ounces?/g, 'oz').replace(/ grams?/g, ' g').replace(/-oz/g, ' oz')
		.replace(/^(Scant|About|Generous)/, word => word.toLowerCase());
}

function words(text: string) {
	return ' ' + text.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim() + ' ';
}

export function methodHtml(html: string, ingredients: string[]): string {
	return html.replace(/<strong>([^<]+)<\/strong>(?:\{([^}]+)\})?/g, (_, name: string, key: string = name) => {
		const bold = `<strong>${name}</strong>`;
		if (key === '-') return bold;
		// **sugar** matches a unique ingredient. {brown sugar} selects an alias,
		// {sugar:2} a repeated ingredient, and {=1 tbsp} a step-specific portion.
		const [query, position] = key.split(':');
		const matches = ingredients.filter(item => words(item).includes(words(query)));
		const line = matches[Number(position ?? 1) - 1];
		if (!key.startsWith('=') && (!line || matches.length > 1 && !position)) {
			if (key !== name) throw new Error(`Check ingredient reference: ${key}`);
			return bold;
		}
		let amount = key.startsWith('=') ? key.slice(1) : ingredientAmount(line);
		if (!amount) return bold;
		if (/juice|zest/.test(name) && /^(?:\d+(?:\/\d+)?)(?: large)?$/.test(amount)) {
			const fruit = line.match(/\b(lime|lemon)\b/)?.[0];
			if (fruit) amount += ' ' + fruit;
		}
		const safe = amount.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
		return `${bold} <span class="method-amount">(<span data-scale>${safe}</span>)</span>`;
	});
}
