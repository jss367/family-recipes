import test from 'node:test';
import assert from 'node:assert/strict';
import { ingredientAmount, methodHtml, scaleText } from '../src/lib/method.ts';

test('directions use the matching ingredient, including repeated names and divided amounts', () => {
	const html = methodHtml('<strong>oil</strong>{oil:2}, <strong>vegetables</strong>{vegetable mix}, <strong>water</strong>{=5 tbsp}, <strong>salt</strong>',
		['1 teaspoon oil', '2 tablespoons oil', '3 cups vegetable mix', '1 cup cold water, divided', 'Salt, to taste']);
	assert.equal(html.replace(/<[^>]*>/g, ''), 'oil (2 tbsp), vegetables (3 cups), water (5 tbsp), salt');
	assert.throws(() => methodHtml('<strong>oil</strong>{oil:3}', ['1 teaspoon oil']));
	assert.equal(methodHtml('<strong>oil</strong>', ['1 teaspoon oil', '2 tablespoons oil']), '<strong>oil</strong>');
});

test('measurements keep ranges, counts, and original units', () => {
	assert.equal(ingredientAmount('2 1/8 teaspoons vegetable base'), '2 1/8 tsp');
	assert.equal(ingredientAmount('1/3 to 1/2 cup water'), '1/3 to 1/2 cup');
	assert.equal(ingredientAmount('1 packet hot chocolate mix'), '1 packet');
	assert.equal(ingredientAmount('3 garlic cloves, chopped'), '3 cloves');
	assert.equal(ingredientAmount('2 (15-oz) cans white beans'), '2 cans, 15 oz each');
	assert.equal(ingredientAmount('1 tablespoon plus 1 teaspoon lime juice'), '1 tbsp plus 1 tsp');
});

test('batch changes scale amounts without scaling package sizes, times, or per-serving quantities', () => {
	for (const [original, doubled] of [
		['1/2 cup', '1 cup'], ['1 1/2 cups', '3 cups'], ['1/3 to 1/2 cup', '2/3 to 1 cup'],
		['1 (15 oz) can beans', '2 (15 oz) cans beans'], ['2 cans, 15 oz each', '4 cans, 15 oz each'],
		['1 packet hot chocolate mix', '2 packets hot chocolate mix'],
		['2 fillets (about 6 oz each)', '4 fillets (about 6 oz each)'],
		['12 oz chocolate (60% to 70% cacao)', '24 oz chocolate (60% to 70% cacao)'],
		['250g beans, soaked 6 to 8 hours', '500g beans, soaked 6 to 8 hours'],
		['2 slices per serving', '2 slices per serving'],
		['1 cup/8 ounces yogurt', '2 cups/16 ounces yogurt'],
	]) {
		assert.equal(scaleText(original, 1), original);
		assert.equal(scaleText(original, 2), doubled);
	}
	assert.equal(scaleText('2 1/8 tsp', 3), '6 3/8 tsp');
});
