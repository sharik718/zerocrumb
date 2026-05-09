const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const mongoose = require("mongoose");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "..")));

// Gemini AI setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Local fallback recipe dataset and simple responder for offline/demo mode
const localRecipes = [
    { ingredients: ['bread', 'eggs', 'onion'], title: 'French Toast with Caramelized Onions' },
    { ingredients: ['milk', 'bread', 'banana'], title: 'Banana Bread Pudding' },
    { ingredients: ['chicken', 'rice', 'vegetables'], title: 'Chicken Fried Rice' },
    { ingredients: ['pasta', 'tomato', 'cheese'], title: 'Pasta Primavera' },
    { ingredients: ['potato', 'onion', 'egg'], title: 'Spanish Tortilla' },
    { ingredients: ['bread', 'cheese', 'tomato'], title: 'Caprese Sandwich' }
];

function generateFallbackReply(userMessage) {
    try {
        if (!userMessage) return 'Please write what you have or what you need help with.';
        const text = String(userMessage).toLowerCase();
        if (text.includes('donate') || text.includes('ngo')) {
            return 'You can donate surplus food — open the NGOs page: /ngo.html to find nearby donation points.';
        }
        if (text.includes('restaurant') || text.includes('surplus')) {
            return 'Check nearby restaurants and surplus listings on /restaurants.html.';
        }
        if (text.includes('storage') || text.includes('freeze') || text.includes('keep')) {
            return 'Storage tip: refrigerate perishable items, freeze bread/milk in airtight containers, and use FIFO (first in, first out).';
        }
        const parts = String(userMessage).split(/[\,\s]+/).map(s => s.trim()).filter(Boolean);
        const normalized = new Set(parts.map(p => p.toLowerCase()));
        const suggestions = localRecipes.map(r => {
            const match = r.ingredients.filter(i => normalized.has(i)).length;
            return { r, match };
        }).filter(x => x.match > 0).sort((a,b)=>b.match-a.match);
        if (suggestions.length) {
            const best = suggestions[0];
            return `Try this: ${best.r.title}. Matches ${best.match}/${best.r.ingredients.length} ingredients.`;
        }
        return "I'm unable to reach the AI service right now — try entering a few ingredients (eg. 'bread, eggs') or open the dashboard to use pantry suggestions.";
    } catch (e) {
        console.error('Fallback generator error', e);
        return "AI service unavailable and fallback failed. Try again later.";
    }
}

// ========================================
// SAMPLE MARKETPLACE DATA
// ========================================

const marketplaceData = [
    {
        id: 1,
        name: "Chocolate Cake Box",
        category: "bakery",
        vendor: "Sweet Dreams Bakery",
        originalPrice: 500,
        currentPrice: 200,
        currentDiscount: 60,
        savings: 300,
        expiryTime: new Date(Date.now() + 90 * 60000).toISOString(), // 90 minutes
        discount: 60,
        emoji: "🎂",
        description: "Fresh chocolate cake - 2 slices",
        quantity: 2
    },
    {
        id: 2,
        name: "Margherita Pizza",
        category: "prepared",
        vendor: "Pizza Paradise",
        originalPrice: 400,
        currentPrice: 240,
        currentDiscount: 40,
        savings: 160,
        expiryTime: new Date(Date.now() + 120 * 60000).toISOString(), // 120 minutes
        discount: 40,
        emoji: "🍕",
        description: "Fresh pizza - 2 slices",
        quantity: 1
    }
];

// Allow sellers to add simple kitchen product listings
app.post('/marketplace', (req, res) => {
    try {
        const body = req.body || {};
        const { name, category, vendor, originalPrice, quantity, expiryTime, description, emoji, discount } = body;

        if (!name || !originalPrice || !expiryTime) {
            return res.status(400).json({ error: 'Missing required fields: name, originalPrice, expiryTime' });
        }

        const listing = {
            id: Date.now(),
            name,
            category: category || 'grocery',
            vendor: vendor || 'My Kitchen',
            originalPrice: parseInt(originalPrice, 10) || 0,
            sellPrice: typeof body.sellPrice === 'number' ? body.sellPrice : (body.sellPrice ? parseInt(body.sellPrice, 10) : undefined),
            quantity: parseInt(quantity, 10) || 1,
            expiryTime: new Date(expiryTime).toISOString(),
            description: description || '',
            emoji: emoji || '🍱',
            discount: typeof discount === 'number' ? discount : (discount ? parseInt(discount, 10) : 0),
            createdAt: new Date().toISOString()
        };

        marketplaceData.unshift(listing);

        res.json({ success: true, listing });
    } catch (err) {
        console.error('Failed to create marketplace listing', err);
        res.status(500).json({ error: 'Failed to create listing' });
    }
});

// ========================================
// AI CHAT ENDPOINT
// ========================================

app.post('/chat', async (req, res) => {
    const userMessage = req.body && req.body.message ? req.body.message : '';
    if (!userMessage || !String(userMessage).trim()) {
        return res.status(400).json({ reply: 'Please enter a message' });
    }

    // Try AI if API key present; otherwise immediately use fallback
    if (process.env.GEMINI_API_KEY) {
        try {
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
            const prompt = `You are ZeroCrumb AI Chef. User Message: ${userMessage}\nGive short, practical and friendly advice.`;
            const result = await model.generateContent(prompt);
            const aiText = (result && result.response && result.response.text && result.response.text()) || null;
            if (aiText) {
                return res.json({ reply: aiText, ai: true });
            }
            console.warn('AI returned empty response, falling back');
        } catch (err) {
            console.error('AI generation failed, falling back to local responder:', err && err.message ? err.message : err);
        }
    } else {
        console.warn('No GEMINI_API_KEY set — using local fallback for /chat');
    }

    // Final: always return a local fallback so frontend remains functional
    try {
        const fallback = generateFallbackReply(userMessage);
        return res.json({ reply: fallback, fallback: true });
    } catch (e) {
        console.error('Fallback generator also failed', e);
        return res.status(500).json({ reply: 'Backend AI error', error: String(e) });
    }
});

// ========================================
// DONATION API
// ========================================

app.post("/donations", (req, res) => {
    try {
        const { ngoId, items, pickupDate, pickupTime } = req.body;

        if (!ngoId || !items || items.length === 0) {
            return res.status(400).json({
                error: "Invalid donation data"
            });
        }

        const donation = {
            id: Date.now(),
            ngoId,
            items,
            pickupDate,
            pickupTime,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        res.json({
            success: true,
            message: "Donation scheduled successfully",
            donation
        });

    } catch (error) {
        console.error('Donation create error', error);
        res.status(500).json({ error: 'Failed to create donation' });
    }
});

// ========================================
// MARKETPLACE APIs
// ========================================

app.get("/marketplace", (req, res) => {
    res.json(marketplaceData);
});

app.get("/marketplace/:id", (req, res) => {
    try {
        const listing = marketplaceData.find(l => l.id === parseInt(req.params.id));
        if (!listing) return res.status(404).json({ error: 'Listing not found' });
        res.json(listing);
    } catch (error) {
        console.error('Marketplace fetch error', error);
        res.status(500).json({ error: 'Failed to fetch listing' });
    }
});

app.post("/marketplace/:id/reserve", (req, res) => {
    try {
        const { quantity } = req.body;

        const listing = marketplaceData.find(
            l => l.id === parseInt(req.params.id)
        );

        if (!listing) {
            return res.status(404).json({
                error: "Listing not found"
            });
        }

        if (quantity > listing.quantity) {
            return res.status(400).json({
                error: "Insufficient quantity"
            });
        }

        const reservation = {
            id: Date.now(),
            listingId: listing.id,
            quantity,
            totalPrice: listing.currentPrice * quantity,
            totalSavings: listing.savings * quantity,
            status: "reserved",
            createdAt: new Date().toISOString()
        };

        res.json({
            success: true,
            message: "Meal reserved successfully",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            error: "Failed to reserve meal"
        });
    }
});

// ========================================
// ORDER APIs
// ========================================

app.get("/orders", (req, res) => {
    res.json([]);
});

app.post("/orders", (req, res) => {
    try {
        const { restaurantId, items, deliveryType } = req.body;

        const order = {
            id: Date.now(),
            restaurantId,
            items,
            deliveryType,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        res.json({
            success: true,
            message: "Order created successfully",
            order
        });

    } catch (error) {
        res.status(500).json({
            error: "Failed to create order"
        });
    }
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        message: "ZeroCrumb API is running",
        version: "2.0"
    });
});

// ========================================
// START SERVER
// ========================================

async function startServer() {

    const MONGO =
        process.env.MONGODB_URI ||
        "mongodb://127.0.0.1:27017/zerocrumb";

    try {
        await mongoose.connect(MONGO);

        console.log("🗄️ Connected to MongoDB");

    } catch (err) {

        console.warn(
            "MongoDB connection failed:",
            err.message
        );
    }

    // NGO Routes
    try {
        const ngoApi = require("./routes/ngoRoutes");
        app.use("/", ngoApi);
    } catch (err) {
        console.warn("ngoRoutes not mounted:", err.message);
    }

    // Restaurant Routes
    try {
        const restApi = require("./routes/restaurantRoutes");
        app.use("/", restApi);
    } catch (err) {
        console.warn("restaurantRoutes not mounted:", err.message);
    }

    // Donation AI Routes
    try {
        const donationApi =
            require("./routes/donationRoutes")(genAI);

        app.use("/", donationApi);

    } catch (err) {
        console.warn("donationRoutes not mounted:", err.message);
    }

    // Pickup Routes
    try {
        const pickupApi = require("./routes/pickupRoutes");
        app.use("/", pickupApi);
    } catch (err) {
        console.warn("pickupRoutes not mounted:", err.message);
    }

    // API Routes
    try {
        const apiRoutes = require("./routes/apiRoutes");
        app.use("/", apiRoutes);
    } catch (err) {
        console.warn("apiRoutes not mounted:", err.message);
    }

    // Product lookup / upload for scanner integration
    try {
        const productApi = require('./routes/productRoutes')
        app.use('/', productApi)
    } catch (e) {
        console.warn('productRoutes not mounted', e.message)
    }

    // Additional Features
    try {
        const smart =
            require("./routes/smartRedistribution");

        app.use("/", smart);

    } catch (e) {
        console.warn(
            "smartRedistribution not mounted",
            e.message
        );
    }

    try {
        const fridge =
            require("./routes/fridgeRoutes");

        app.use("/", fridge);

    } catch (e) {
        console.warn(
            "fridgeRoutes not mounted",
            e.message
        );
    }

    try {
        const pred =
            require("./routes/predictionRoutes");

        app.use("/", pred);

    } catch (e) {
        console.warn(
            "predictionRoutes not mounted",
            e.message
        );
    }

    try {
        const impact =
            require("./routes/impactRoutes");

        app.use("/", impact);

    } catch (e) {
        console.warn(
            "impactRoutes not mounted",
            e.message
        );
    }

    // Smart discounts & rescues routes
    try {
        const sd = require('./routes/smartDiscountRoutes');
        app.use('/', sd);
    } catch (e) {
        console.warn('smartDiscountRoutes not mounted', e.message);
    }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`✅ ZeroCrumb running on port ${PORT}`);
        console.log(`📡 http://localhost:${PORT}`);
    });
}

startServer();