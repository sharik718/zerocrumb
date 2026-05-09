/**
 * Enhanced AI Chat - ZeroCrumb Smart Assistant
 * Features: Recipes, Storage Tips, Donations, NGOs, Restaurants
 */

// Enhanced send message function with context
async function sendMessage() {
    const input = document.getElementById("user-input");
    const message = input.value.trim();

    if (message === "") return;

    const chatBox = document.getElementById("chat-box");

    // Display user message
    chatBox.innerHTML += `
        <div class="user-msg">
            ${escapeHtml(message)}
        </div>
    `;

    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        // Prepare context from pantry data
        const pantryItems = JSON.parse(localStorage.getItem('pantryItems') || '[]');
        const pantryContext = pantryItems.length > 0 
            ? pantryItems.map(item => `${item.name} (${item.quantity}) - expires ${item.expiry}`).join(', ')
            : 'Empty';

        // Enhanced prompt with context
        const enhancedPrompt = `
You are ZeroCrumb AI - a smart food waste reduction assistant.

User's Pantry: ${pantryContext}

User Message: ${message}

Please provide helpful advice on:
- Recipe suggestions using available ingredients
- Food storage and freezing methods
- Identifying expiring items
- Recommending nearby NGOs for donations
- Suggesting restaurant surplus options
- Environmental impact and sustainability tips

Keep responses concise, actionable, and eco-friendly focused.
`;

        const response = await fetch("http://localhost:5000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: enhancedPrompt,
            }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        // Add suggestions based on message content
        let suggestions = "";
        
        if (message.toLowerCase().includes('recipe') || message.toLowerCase().includes('cook')) {
            suggestions = getRecipeSuggestions(message);
        } else if (message.toLowerCase().includes('donate') || message.toLowerCase().includes('ngo')) {
            suggestions = getDonationSuggestions();
        } else if (message.toLowerCase().includes('restaurant') || message.toLowerCase().includes('order')) {
            suggestions = getRestaurantSuggestions();
        } else if (message.toLowerCase().includes('storage') || message.toLowerCase().includes('freeze')) {
            suggestions = getStorageTips(message);
        }

        // Display AI response
        chatBox.innerHTML += `
            <div class="bot-msg">
                ${escapeHtml(data.reply || data.message || "no ai response")}
                ${suggestions ? `<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(0,0,0,0.1); font-size: 0.9rem;">${suggestions}</div>` : ''}
            </div>
        `;

        chatBox.scrollTop = chatBox.scrollHeight;

    } catch (error) {
        chatBox.innerHTML += `
            <div class="bot-msg" style="background: #ffebee; color: #d32f2f;">
                ❌ AI server error. Please check backend connection.
            </div>
        `;
    }
}

/**
 * Get recipe suggestions
 */
function getRecipeSuggestions(userInput) {
    const suggestions = {
        'rice': ['Rice Pudding', 'Fried Rice', 'Rice Soup'],
        'milk': ['Pancakes', 'Custard', 'Milkshake'],
        'egg': ['Omelette', 'Scrambled Eggs', 'Egg Curry'],
        'bread': ['Sandwich', 'Breadcrumbs', 'Bread Pudding'],
        'chicken': ['Chicken Curry', 'Grilled Chicken', 'Chicken Soup']
    };

    for (const [ingredient, recipes] of Object.entries(suggestions)) {
        if (userInput.toLowerCase().includes(ingredient)) {
            return `<strong>💡 Try these recipes:</strong> ${recipes.join(', ')}`;
        }
    }
    
    return '';
}

/**
 * Get donation suggestions
 */
function getDonationSuggestions() {
    return `
        <strong>🤝 Quick Actions:</strong>
        <a href="ngo.html" style="color: #2e7d32; text-decoration: underline; display: inline-block; margin-top: 5px;">
            → Find nearby NGOs
        </a>
    `;
}

/**
 * Get restaurant suggestions
 */
function getRestaurantSuggestions() {
    return `
        <strong>🍽️ Browse Restaurants:</strong>
        <a href="restaurants.html" style="color: #2e7d32; text-decoration: underline; display: inline-block; margin-top: 5px;">
            → View surplus food deals
        </a>
    `;
}

/**
 * Get storage tips
 */
function getStorageTips(userInput) {
    const tips = {
        'freeze': '❄️ Freezing: Most foods last 2-3 months when frozen. Use airtight containers.',
        'storage': '🏺 Storage: Keep in cool, dry place. Use FIFO (First In, First Out) method.',
        'expiry': '📅 Expiry: Check dates regularly. Store by expiry date for easy tracking.',
        'fresh': '🥬 Fresh Produce: Keep in fridge crisper drawer, away from ethylene-producing fruits.'
    };

    for (const [keyword, tip] of Object.entries(tips)) {
        if (userInput.toLowerCase().includes(keyword)) {
            return `<strong>${tip}</strong>`;
        }
    }
    
    return '';
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Enable Enter key to send message
 */
document.addEventListener('DOMContentLoaded', () => {
    const userInput = document.getElementById('user-input');
    if (userInput) {
        userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
});