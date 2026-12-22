# Keerthana & Julius' Family Favorite Recipes

A personal family cookbook built with Astro and Markdown, hosted on GitHub Pages.

## Add a recipe

1. Duplicate a file in `src/content/recipes/`.
2. Update the recipe details in the frontmatter and method below it.
3. Add a landscape photo to `public/images/` and set the recipe's `image` field to its path.
4. Commit and push. GitHub Actions will rebuild the site automatically.

The content schema is defined in `src/content.config.ts`. It checks required fields during the build so incomplete recipes are caught before deployment.

For recipes with distinct components, group ingredients in preparation order:

```yaml
ingredients:
  - heading: For the rice
    items:
      - 1/2 cup jasmine rice
      - 1/2 cup water
  - heading: For the sauce
    items:
      - 1 tablespoon soy sauce
      - 1 teaspoon sesame oil
```

List each component's share of a divided ingredient under that component. Simple recipes can keep a plain list of ingredient strings. Search, pantry matching, and grocery lists include ingredients from every group automatically.

### Amounts in the directions

Bold the ingredient when you use it, as in `Whisk the **cornstarch** into the **water**.` The recipe page adds the amount from the ingredient list when the bold words match a single line. Use a short reference immediately after the bold text for special cases.

- `**vegetables**{vegetable mix}` looks up a different phrase in the ingredient list.
- `**oil**{oil:2}` uses the second matching line, counting from the top across all groups.
- `**water**{=5 tbsp}` gives the portion used in this step. Check that all portions add up to the listed total.
- `**salt**{-}` leaves out the amount, for example when adding a pinch before measuring the rest.

When you split one measurement, tell the cook to measure the total first. Give the first portion or say “half,” then refer to the rest without making the cook measure again. For example, `Measure out the **cold water**. Use **water from the cup**{=5 tbsp} for the slurry. Heat the remaining **water**{-}.` Keep individual amounts when the portions are measured separately, such as a topping listed under its own heading.

Check each batch size after editing a recipe. Keep oven temperatures, pan sizes, cooking times, and per-serving instructions in plain text.

## Batch size

Choose **½×**, **1×**, **2×**, or **3×** on a recipe page to change servings, ingredients, and measured amounts in the directions. Printing uses the selected quantities. Times, temperatures, pan sizes, and recipe notes stay as written.

## Finding and cooking a recipe

Use the **Prep + cook** filters with search, category, or pantry matching. Each limit uses the total minutes on the recipe card. Check the directions for extra soaking or chilling time.

Tap an ingredient or numbered step to check it off. Each list has its own **Reset** button. Checks survive a refresh in the same tab when session storage is available. They are separate from the grocery list and hidden when printing.

Choose **Step by step** to read one direction at a time with the selected batch amounts. Checking **Step complete** marks the step on the full recipe and advances to the next step. Checking the last step closes the guide. Unchecking a step keeps you on it. Use the buttons, arrow keys, or a horizontal swipe to move between steps without changing your checkmarks. Turn on **Cook mode** before opening the guide to keep the screen awake on supported devices.

## Pantry and weekly menu

Enter comma-separated pantry ingredients on the home page to rank recipes by the proportion of required ingredients on hand. Open a recipe’s missing-ingredients list to see what else you need. Water, ice, and explicitly optional ingredients are excluded from the ranking. Matching checks ingredient names, not available quantities, and recognizes common varieties and aliases.

Use **Add to menu** on recipe cards or recipe pages, then open **This week’s menu & grocery list**. Recipes added from a card start at 1×. Recipes added from a recipe page use the selected batch size. Changing the batch size of a recipe already on the menu updates the grocery list. The checklist totals compatible quantities and shows ranges, alternatives, and package sizes separately. Check items individually or use **Check off pantry matches**, then copy the remaining shopping list.

The pantry, menu, and checklist are saved in local browser storage and do not sync across devices. Clearing the menu starts a new plan without clearing the pantry. Changing the recipes contributing to a grocery item resets that item’s checkmark so its new quantity can be reviewed.

## Deployment

The workflow in `.github/workflows/deploy.yml` deploys pushes to `main` through GitHub Pages. The site is configured for:

[https://jss367.github.io/family-recipes/](https://jss367.github.io/family-recipes/)

Generated recipe photography was created specifically for this project with OpenAI's built-in image generation tool.
