import test from 'node:test';
import assert from 'node:assert/strict';
import { scaleText } from '../src/lib/method.ts';
import { groceryList, type PlannerRecipe } from '../src/lib/ingredients.ts';

test('half batches keep exact fractions, divided measures, and ranges', () => {
	for (const [original, half] of [
		['1/3 cup maple syrup', '1/6 cup maple syrup'],
		['1 1/2 cups milk', '3/4 cup milk'],
		['1/8 teaspoon salt', '1/16 teaspoon salt'],
		['1 to 2 tablespoons sugar', '1/2 to 1 tablespoon sugar'],
		['2 cups plus 2 tablespoons water', '1 cup plus 1 tablespoon water'],
		['5 tbsp', '2 1/2 tbsp'],
		['11 tbsp', '5 1/2 tbsp'],
		['1 large egg', '1/2 large egg'],
		['2 large eggs', '1 large egg'],
		['2 (15-oz) cans white beans', '1 (15-oz) can white beans'],
		['1 can, 8 oz', '1/2 of an 8-oz can'],
		['1 can, 13.5 oz', '1/2 of a 13.5-oz can'],
		['2 cans, 15 oz each', '1 can, 15 oz'],
		['13.5 oz coconut milk, one can', '6.75 oz coconut milk, 1/2 can'],
		['2 skin-on salmon fillets (about 6 oz each)', '1 skin-on salmon fillet (about 6 oz each)'],
		['Salt to taste', 'Salt to taste'],
	]) assert.equal(scaleText(original, 0.5), half, original);
	assert.equal(scaleText('1 can, 13.5 oz', 2), '2 cans, 13.5 oz each');
});

test('shopping quantities combine different batches while preserving package details', () => {
	const recipes: PlannerRecipe[] = [
		{ id: 'a', title: 'A', servings: 2, url: '/a', ingredients: ['2 garlic cloves', '2 (15 oz) cans beans', 'Salt to taste'] },
		{ id: 'b', title: 'B', servings: 2, url: '/b', ingredients: ['1 garlic clove'] },
	];
	const list = groceryList(recipes, { a: 0.5, b: 3 });
	const original = groceryList(recipes);
	const garlic = list.find(item => item.key === 'garlic')!;
	assert.deepEqual(garlic.amounts, ['4 cloves']);
	assert.deepEqual(garlic.sources.map(item => item.text), ['1 garlic clove', '3 garlic cloves']);
	assert.deepEqual(list.find(item => item.key === 'bean')?.amounts, ['1 (15 oz) can beans']);
	assert.notEqual(garlic.checkKey, original.find(item => item.key === 'garlic')?.checkKey);
	assert.equal(list.find(item => item.key === 'salt to taste')?.checkKey, original.find(item => item.key === 'salt to taste')?.checkKey);
	assert.equal(recipes[0].ingredients[0], '2 garlic cloves');
});

test('small grocery quantities remain measurable after halving', () => {
	const [salt] = groceryList([{ id: 'a', title: 'A', servings: 1, url: '/a', ingredients: ['1/8 teaspoon salt'] }], { a: 0.5 });
	assert.deepEqual(salt.amounts, ['1/16 tsp']);
});
