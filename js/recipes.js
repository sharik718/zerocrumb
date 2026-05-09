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

// Leftovers management (save/remove leftover items for quick recipe suggestions)
function getLeftovers() {
    try { return JSON.parse(localStorage.getItem('leftovers') || '[]'); } catch (e) { return []; }
}

function saveLeftovers(arr) {
    localStorage.setItem('leftovers', JSON.stringify(arr));
}

function addLeftover(name) {
    if (!name || !name.trim()) return;
    const items = getLeftovers();
    items.push({ id: Date.now(), name: name.trim().toLowerCase() });
    saveLeftovers(items);
    renderLeftovers();
    renderRecipeList('#recipe-suggestions', items.map(i=>i.name));
}

function deleteLeftover(id) {
    const items = getLeftovers().filter(i => i.id !== id);
    saveLeftovers(items);
    renderLeftovers();
    renderRecipeList('#recipe-suggestions', items.map(i=>i.name));
}

function renderLeftovers() {
    const list = document.getElementById('leftover-list');
    if (!list) return;
    const items = getLeftovers();
    if (!items.length) { list.innerHTML = '<li class="empty-state">No leftovers saved yet.</li>'; return; }
    list.innerHTML = items.map(it => `
        <li style="display:flex;justify-content:space-between;align-items:center;">
            <span>${it.name}</span>
            <div style="display:flex;gap:8px;">
                <button class="secondary-btn" onclick="renderRecipeList('#recipe-suggestions', ['${it.name}'])">Suggest</button>
                <button class="action-btn delete" onclick="deleteLeftover(${it.id})">Remove</button>
            </div>
        </li>
    `).join('');
}

document.addEventListener('DOMContentLoaded', ()=>{
    // bind leftover add button
    const addBtn = document.getElementById('leftover-add');
    const input = document.getElementById('leftover-name');
    if (addBtn && input) {
        addBtn.addEventListener('click', ()=>{ addLeftover(input.value); input.value=''; });
        input.addEventListener('keypress', (e)=>{ if (e.key==='Enter'){ addLeftover(input.value); input.value=''; } });
    }
    renderLeftovers();
});
