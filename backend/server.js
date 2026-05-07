const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
const path = require('path');

// Serve frontend static files from project root so pages (ngo.html, index.html)
// load from the same origin as the API. This avoids mixed-origin fetch failures
// when opening pages via the backend server (http://localhost:PORT/ngo.html).
app.use(express.static(path.join(__dirname, '..')));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const mongoose = require('mongoose');

// NOTE: Removed static hardcoded NGO and restaurant arrays to use live Overpass queries.
// Live endpoints are provided in backend/routes/ngoRoutes.js and backend/routes/restaurantRoutes.js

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
        emoji: "🍕",
        description: "Fresh pizza - 2 slices",
        quantity: 1
    }
];

// ========================================
// ENHANCED AI CHAT ENDPOINT
// ========================================

app.post("/chat", async (req, res) => {
    try {
        const userMessage = req.body.message;

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash"
        });

        const prompt = `
You are an AI chef assistant for ZeroCrumb - a smart food waste reduction platform.

Your task:
- Suggest recipes from leftover food ingredients
- Provide food storage and freezing tips
- Detect expiring items and suggest actions
- Recommend nearby NGOs and donation options
- Suggest restaurants with surplus food
- Help reduce food waste
- Give simple, actionable advice

Always be encouraging and focus on sustainability!

User message: ${userMessage}

Provide practical, concise advice.
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });

    } catch (error) {
        console.error("Chat error:", error);
        res.status(500).json({ error: "AI server error" });
    }
});

// NOTE: static /ngos endpoints removed. Use /api/nearby-ngos (Overpass) instead.

// POST donation request
app.post("/donations", (req, res) => {
    try {
        const { ngoId, items, pickupDate, pickupTime } = req.body;
        
        // Validate request
        if (!ngoId || !items || items.length === 0) {
            return res.status(400).json({ error: "Invalid donation data" });
        }

        // Create donation record (in real app, save to database)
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
        res.status(500).json({ error: "Failed to create donation" });
    }
});

// NOTE: static /restaurants endpoints removed. Use /api/nearby-restaurants (Overpass) instead.

// ========================================
// MARKETPLACE API ENDPOINTS
// ========================================

// GET all marketplace listings
app.get("/marketplace", (req, res) => {
    try {
        res.json(marketplaceData);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch listings" });
    }
});

// GET single listing
app.get("/marketplace/:id", (req, res) => {
    try {
        const listing = marketplaceData.find(l => l.id === parseInt(req.params.id));
        if (!listing) {
            return res.status(404).json({ error: "Listing not found" });
        }
        res.json(listing);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch listing" });
    }
});

// POST reserve meal
app.post("/marketplace/:id/reserve", (req, res) => {
    try {
        const { quantity } = req.body;
        const listing = marketplaceData.find(l => l.id === parseInt(req.params.id));
        
        if (!listing) {
            return res.status(404).json({ error: "Listing not found" });
        }

        if (quantity > listing.quantity) {
            return res.status(400).json({ error: "Insufficient quantity" });
        }

        // Create reservation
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
        res.status(500).json({ error: "Failed to reserve meal" });
    }
});

// ========================================
// ORDER API ENDPOINTS
// ========================================

// GET all orders
app.get("/orders", (req, res) => {
    try {
        // Return empty array - orders are managed on frontend
        res.json([]);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch orders" });
    }
});

// POST create order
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
        res.status(500).json({ error: "Failed to create order" });
    }
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        message: "ZeroCrumb API is running",
        version: "2.0",
        features: ["Chat", "NGOs", "Restaurants", "Marketplace", "Orders"]
    });
});

// ========================================
// SERVER START (with MongoDB connect)
// ========================================

async function startServer() {
    const MONGO = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zerocrumb';
    try {
        await mongoose.connect(MONGO, { dbName: 'zerocrumb' });
        console.log('🗄️  Connected to MongoDB');
    } catch (err) {
        console.warn('Could not connect to MongoDB, continuing in degraded mode:', err.message);
    }

    // Mount new backend API routes (Overpass-powered)
    try {
        const ngoApi = require('./routes/ngoRoutes');
        app.use('/', ngoApi);
    } catch (err) {
        console.warn('backend ngoRoutes not mounted:', err.message);
    }

    try {
        const restApi = require('./routes/restaurantRoutes');
        app.use('/', restApi);
    } catch (err) {
        console.warn('backend restaurantRoutes not mounted:', err.message);
    }

    try {
        const donationApi = require('./routes/donationRoutes')(genAI);
        app.use('/', donationApi);
    } catch (err) {
        console.warn('backend donationRoutes not mounted:', err.message);
    }

    // Mount pickup routes for real-time tracking
    try {
        const pickupApi = require('./routes/pickupRoutes');
        app.use('/', pickupApi);
    } catch (err) {
        console.warn('backend pickupRoutes not mounted:', err.message);
    }

    // Mount persisted API routes
    try {
        const apiRoutes = require('./routes/apiRoutes');
        app.use('/', apiRoutes);
    } catch (err) {
        console.warn('backend apiRoutes not mounted:', err.message);
    }

    // Mount additional feature routes
    try { const smart = require('./routes/smartRedistribution'); app.use('/', smart); } catch(e){console.warn('smartRedistribution not mounted',e.message)}
    try { const fridge = require('./routes/fridgeRoutes'); app.use('/', fridge); } catch(e){console.warn('fridgeRoutes not mounted',e.message)}
    try { const pred = require('./routes/predictionRoutes'); app.use('/', pred); } catch(e){console.warn('predictionRoutes not mounted',e.message)}
    try { const impact = require('./routes/impactRoutes'); app.use('/', impact); } catch(e){console.warn('impactRoutes not mounted',e.message)}

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`✅ ZeroCrumb API Server running on port ${PORT}`);
        console.log(`📡 API Documentation:`);
        console.log(`   GET  /health                      - Server health check`);
        console.log(`   POST /chat                        - AI chat assistant`);
        console.log(`   GET  /api/nearby-ngos             - Find nearby NGOs (Overpass)`);
        console.log(`   GET  /api/nearby-restaurants      - Find nearby restaurants (Overpass)`);
        console.log(`   POST /api/ai-donation-help        - Donation AI helper`);
        console.log(`   GET  /marketplace                 - List marketplace items`);
        console.log(`   POST /orders                      - Create new order`);
    });
}

startServer();

// Note: top-level sample routers (routes/donations, routes/needy) are not mounted
// to enforce use of backend routes under /api and Overpass-driven endpoints.

// Mount new backend API routes (Overpass-powered)
try {
    const ngoApi = require('./routes/ngoRoutes');
    app.use('/', ngoApi);
} catch (err) {
    console.warn('backend ngoRoutes not mounted:', err.message);
}

try {
    const restApi = require('./routes/restaurantRoutes');
    app.use('/', restApi);
} catch (err) {
    console.warn('backend restaurantRoutes not mounted:', err.message);
}

try {
    const donationApi = require('./routes/donationRoutes')(genAI);
    app.use('/', donationApi);
} catch (err) {
    console.warn('backend donationRoutes not mounted:', err.message);
}

// Mount pickup routes for real-time tracking
try {
    const pickupApi = require('./routes/pickupRoutes');
    app.use('/', pickupApi);
} catch (err) {
    console.warn('backend pickupRoutes not mounted:', err.message);
}