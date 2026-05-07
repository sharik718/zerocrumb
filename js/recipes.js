// recipes.js
// Recipe suggestion logic for ZeroCrumb
const recipeDataset = [
    { ingredients: ['bread', 'eggs', 'onion'], title: 'French Toast with Caramelized Onions' },
    { ingredients: ['milk', 'bread', 'banana'], title: 'Banana Bread Pudding' },
    { ingredients: ['chicken', 'rice', 'vegetables'], title: 'Chicken Fried Rice' },
    { ingredients: ['pasta', 'tomato', 'cheese'], title: 'Pasta Primavera' },
    { ingredients: ['potato', 'onion', 'egg'], title: 'Spanish Tortilla' },
    { ingredients: ['bread', 'cheese', 'tomato'], title: 'Caprese Sandwich' },
    { ingredients: ['rice', 'beans', 'corn'], title: 'Mexican Rice Bowl' },
    { ingredients: ['bread', 'peanut butter', 'jelly'], title: 'Classic PB&J' },
    { ingredients: ['eggs', 'cheese', 'spinach'], title: 'Spinach and Cheese Omelette' },
    { ingredients: ['pasta', 'garlic', 'oil'], title: 'Garlic Spaghetti Aglio e Olio' }
];

function normalizeIngredients(text) {
    return text
        .split(',')
        .map(item => item.trim().toLowerCase())
        .filter(Boolean);
}

function getRecipeSuggestions(availableIngredients) {
    const normalized = new Set(availableIngredients.map(i => i.toLowerCase()));
    const suggestions = recipeDataset.map(recipe => {
        const matchCount = recipe.ingredients.filter(ing => normalized.has(ing)).length;
        return { ...recipe, matchCount };
    }).filter(item => item.matchCount > 0);

    suggestions.sort((a, b) => b.matchCount - a.matchCount || a.title.localeCompare(b.title));
    return suggestions.slice(0, 5);
}

function getRecipeResponse(inputText) {
    const ingredients = normalizeIngredients(inputText);
    if (!ingredients.length) {
        return 'Please type ingredients separated by commas like "bread, eggs, tomato".';
    }

    const suggestions = getRecipeSuggestions(ingredients);
    if (!suggestions.length) {
        return 'I could not find a matching recipe from your ingredients. Try adding more pantry items or try another combination!';
    }

    const best = suggestions[0];
    return `With <strong>${ingredients.join(', ')}</strong>, try <strong>${best.title}</strong>. You match ${best.matchCount}/${best.ingredients.length} ingredients.`;
}

function renderRecipeList(selector, ingredients) {
    const listEl = document.querySelector(selector);
    if (!listEl) return;

    const suggestions = getRecipeSuggestions(ingredients);
    if (!suggestions.length) {
        listEl.innerHTML = '<li>Add more pantry items to unlock recipes.</li>';
        return;
    }

    listEl.innerHTML = suggestions.map(recipe => `
        <li>
            <strong>${recipe.title}</strong>
            <div class="recipe-meta">Uses: ${recipe.ingredients.join(', ')}</div>
        </li>
    `).join('');
}

function suggestRecipesFromPantry() {
    renderRecipeList('#recipe-suggestions', getPantryItems().map(item => item.name));
}
