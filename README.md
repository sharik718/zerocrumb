# 🌱 ZeroCrumb v2.0 - Smart Food Waste Reduction Platform

**Building a sustainable future by connecting surplus food with those in need.**

A professional multi-page platform similar to **Too Good To Go** but with advanced features for food waste reduction, NGO connections, restaurant surplus management, and smart logistics.

---

## 📋 Table of Contents
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [How to Run](#how-to-run)
- [API Documentation](#api-documentation)
- [Page Guide](#page-guide)
- [Environment Setup](#environment-setup)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

### 🎯 Core Features
- ✅ **Smart Pantry Management** - Track ingredients with expiry dates
- ✅ **AI Recipe Assistant** - Get recipes from leftovers using Gemini API
- ✅ **NGO Finder** - Locate nearby food banks and donation centers
- ✅ **Restaurant Deals** - Browse surplus food from local restaurants with discounts
- ✅ **Smart Marketplace** - Too Good To Go-style food listing with dynamic pricing
- ✅ **Order Tracking** - Real-time delivery and pickup tracking
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile devices

### 🗺️ Advanced Features
- **Leaflet Map Integration** - Find NGOs and restaurants near you
- **Real-time Distance Calculation** - Shows distance to each location
- **Dynamic Pricing** - Marketplace prices decrease as expiry approaches
- **Flash Deals** - Time-limited surplus food offers
- **Impact Tracking** - Track meals saved, CO2 reduced, families helped
- **User Impact Dashboard** - See your contribution to sustainability

### 🤖 AI Features
- **Smart Recipe Suggestions** - Based on your pantry items
- **Storage Tips** - How to store and freeze food properly
- **Donation Recommendations** - Find best NGOs based on your location
- **Expiry Detection** - Get alerts for items about to expire
- **Food Waste Prevention** - Personalized advice for your usage patterns

---

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Responsive design with glassmorphism effects
- **Vanilla JavaScript** - No build tools required
- **Leaflet.js** - Interactive maps
- **OpenStreetMap** - Free mapping service
- **Font: Poppins** - Modern typography

### Backend
- **Node.js** - Server runtime
- **Express.js** - REST API framework
- **Google Gemini API** - AI assistant

### Data Storage
- **LocalStorage** - Client-side data persistence
- **Sample JSON Data** - For development/testing

---

## 📁 Project Structure

```
FOODRM/
├── 📄 index.html                 # Login page
├── 📄 dashboard.html             # Main dashboard (Overview, Pantry, Recipes)
├── 📄 ngo.html                   # NGO finder & map
├── 📄 restaurants.html           # Restaurant deals & surplus
├── 📄 marketplace.html           # Marketplace with dynamic pricing
├── 📄 logistics.html             # Order tracking & delivery
│
├── 📁 js/                        # JavaScript files
│   ├── chat.js                   # ✨ Enhanced AI chat assistant
│   ├── storage.js                # Data management
│   ├── donations.js              # Donation logic
│   ├── pantry.js                 # Pantry management
│   └── recipes.js                # Recipe handling
│
├── 📁 pages/
│   └── data.js                   # Shared data & utilities
│
├── 📁 assets/                    # Images and icons
│
├── 📁 backend/                   # Node.js Backend
│   ├── server.js                 # ✨ Enhanced Express server with 6 API routes
│   ├── package.json              # Dependencies
│   └── .env                      # Environment variables (not tracked)
│
├── 📄 style.css                  # Login page styles
├── 📄 dashboard.css              # Dashboard styles
├── 📄 ngo.css                    # NGO page styles
├── 📄 restaurants.css            # Restaurant page styles
├── 📄 marketplace.css            # Marketplace page styles
├── 📄 logistics.css              # Logistics page styles
│
├── 📄 package.json               # Root package config
├── 📄 README.md                  # This file
└── 📄 .env.example               # Environment template

```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v14+) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (optional)
- **Google Gemini API Key** - [Get free key](https://makersuite.google.com/app/apikey)

### Step 1: Clone or Download Project
```bash
# If using Git
git clone <repository-url>
cd FOODRM

# Or extract the ZIP file and navigate to FOODRM folder
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the `backend/` folder:

```env
# .env (backend/.env)
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=5000
```

**Getting Gemini API Key:**
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key and paste into `.env`

### Step 4: Verify Installation
```bash
# In backend directory
npm start
```

Expected output:
```
✅ ZeroCrumb API Server running on port 5000
📡 API Documentation:
   GET  /health              - Server health check
   POST /chat                - AI chat assistant
   GET  /ngos                - List all NGOs
   ...
```

---

## ▶️ How to Run

### Option 1: Full Setup (Recommended)

**Terminal 1 - Start Backend API:**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 - Open Frontend:**
```bash
# Option A: Open directly with Live Server (VS Code)
# Right-click index.html → Open with Live Server

# Option B: Use Python's built-in server
python -m http.server 8000
# Then open http://localhost:8000 in browser

# Option C: Use Node's http-server
npm install -g http-server
http-server -p 8000
```

### Option 2: Quick Frontend Only
If backend is already running:
1. Open `index.html` in a browser
2. Login with any credentials
3. Start exploring!

### Option 3: Development Mode with Auto-Reload
```bash
# Install nodemon (optional)
cd backend
npm install -D nodemon

# Update package.json "start" script:
# "start": "nodemon server.js"

npm start
```

---

## 🔌 API Documentation

### Base URL
```
http://localhost:5000
```

### Endpoints

#### 1. **Health Check**
```
GET /health
```
Response:
```json
{
  "status": "OK",
  "message": "ZeroCrumb API is running",
  "version": "2.0",
  "features": ["Chat", "NGOs", "Restaurants", "Marketplace", "Orders"]
}
```

#### 2. **AI Chat Assistant** ⭐
```
POST /chat
Content-Type: application/json

Body:
{
  "message": "I have rice, milk, and eggs. What can I cook?"
}

Response:
{
  "reply": "You can make delicious fried rice, omelettes, or custard..."
}
```

#### 3. **Get NGOs**
```
GET /ngos
```
Returns array of nearby NGO objects with location, ratings, services

#### 4. **Get Restaurants**
```
GET /restaurants
```
Returns array of restaurants with surplus food listings

#### 5. **Get Marketplace Items**
```
GET /marketplace
```
Returns array of food listings with dynamic pricing

#### 6. **Create Order**
```
POST /orders
Content-Type: application/json

Body:
{
  "restaurantId": 1,
  "items": ["Margherita Pizza"],
  "deliveryType": "pickup"
}
```

---

## 📄 Page Guide

### 🏠 **Dashboard** (index.html → dashboard.html)
- **Overview**: Key statistics and impact metrics
- **Pantry**: Add, manage, and track ingredients
- **Recipes**: Get AI-suggested recipes
- **Chat Bot**: Talk to ZeroCrumb AI assistant
- **Donations**: Track food donations

**How to use:**
1. Add items to pantry with expiry dates
2. Ask AI for recipes
3. See alerts for expiring items
4. Donate to NGOs

---

### 🏢 **NGOs** (ngo.html)
- **Map Integration**: Shows NGO locations on interactive map
- **Distance Display**: Auto-calculates distance from user
- **NGO Cards**: Detailed info including ratings, hours, services
- **Filter & Search**: Find NGOs by type or name
- **Donation Flow**: Directly donate from pantry items

**Features:**
- 📍 Current location tracking
- 🚗 Route visualization on map
- 📋 NGO services listing
- 💬 Direct contact options

**How to use:**
1. Click "Use My Location" to find nearby NGOs
2. Click on NGO cards to see details
3. Click "Donate Food" to send items to NGO
4. Check "Request Pickup" for scheduled collection

---

### 🍽️ **Restaurants** (restaurants.html)
- **Surplus Food Deals**: Browse restaurants offering discounted surplus
- **Flash Deals**: Time-limited offers with countdown
- **Dynamic Pricing**: Price decreases as expiry approaches
- **Delivery Options**: Pickup or delivery selection
- **Rating System**: See restaurant ratings and reviews

**Features:**
- 🔴 Up to 60% discount on surplus
- ⏱️ Flash deals expiring soon
- 🗺️ Restaurant location map
- 📊 Customer ratings and reviews

**How to use:**
1. Browse nearby restaurants
2. Check flash deals section
3. Click "Reserve Meal"
4. Choose pickup or delivery
5. Track order in Logistics

---

### 🔥 **Marketplace** (marketplace.html)
- **Dynamic Pricing**: Prices drop as items expire (like Too Good To Go)
- **Multiple Categories**: Bakery, Prepared, Dairy, Produce, Grocery
- **Wishlist**: Save favorite items
- **Filter by Price**: Find deals in your budget
- **Real-time Countdown**: Shows time remaining before expiry

**Features:**
- 💰 Dynamic pricing algorithm
- ⏰ Real-time expiry countdown
- 🎯 Category filtering
- 💝 Wishlist system
- 📊 Total savings tracker

**How to use:**
1. Browse all available food listings
2. Filter by category or price
3. Reserve meals before expiry
4. Add to wishlist for quick access
5. Pay and pickup at vendor

---

### 📦 **Logistics** (logistics.html)
- **Order Tracking**: Real-time status of all orders
- **Driver Assignment**: See assigned driver details
- **Timeline**: Step-by-step order progress
- **Delivery Simulation**: Fake driver with auto-updates
- **Multiple Tabs**: Active, Completed, History

**Features:**
- 🚗 Driver tracking with rating
- 📍 Live progress bar
- 🗓️ Order timeline with timestamps
- 📞 Driver contact info
- 💬 Support ticket creation

**How to use:**
1. View active orders
2. See driver details and ETA
3. Track delivery progress
4. Click "Track Order" for live updates
5. Contact support if needed

---

## ⚙️ Environment Setup

### Google Gemini API Setup

1. **Get Free API Key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with Google account
   - Click "Create API Key"
   - Copy the key

2. **Add to .env:**
   ```
   GEMINI_API_KEY=sk-1234567890abcdefghijklmnop
   ```

3. **Test:**
   ```bash
   curl -X POST http://localhost:5000/chat \
     -H "Content-Type: application/json" \
     -d '{"message":"I have rice and milk"}'
   ```

### LocalStorage Data Structure

**Pantry Items:**
```json
[
  {
    "name": "Rice",
    "quantity": 2,
    "expiry": "2026-05-20",
    "unit": "kg"
  }
]
```

**Reservations:**
```json
[
  {
    "id": 1234567890,
    "listingId": 1,
    "name": "Chocolate Cake",
    "price": 200,
    "status": "reserved"
  }
]
```

---

## 🆘 Troubleshooting

### ❌ Backend Won't Start
```bash
# Check Node.js is installed
node --version

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check port 5000 is not in use
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows
```

### ❌ CORS Error
**Error:** "Access to XMLHttpRequest blocked by CORS policy"

**Solution:** Make sure backend is running on port 5000
```bash
cd backend
npm start
# Should show "Server running on port 5000"
```

### ❌ Map Not Showing
**Check:**
1. Internet connection (OpenStreetMap needs it)
2. Console for errors (F12)
3. Leaflet CSS is loaded

### ❌ AI Chat Not Working
**Check:**
1. `.env` file has valid `GEMINI_API_KEY`
2. Backend is running (`npm start` in backend folder)
3. API key has sufficient quota at [Google AI Studio](https://makersuite.google.com/app/apikey)

### ❌ LocalStorage Errors
**Solution:** Clear browser storage
```javascript
// In browser console:
localStorage.clear();
location.reload();
```

---

## 📈 Performance Tips

1. **Lazy Load Images**: Use loading="lazy" for images
2. **Cache API Responses**: Implemented in data.js
3. **Minimize API Calls**: Batch requests where possible
4. **Use Compression**: Enable gzip in production

---

## 🔐 Security Best Practices

1. **Never commit .env**: Use `.env.example` template
2. **Validate Input**: All API endpoints validate data
3. **HTTPS Only**: Use HTTPS in production
4. **API Rate Limiting**: Implement in production backend
5. **CORS Whitelist**: Specify allowed origins

---

## 🚀 Deployment Guide

### Deploy Backend to Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Deploy Frontend to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

---

## 📊 Future Enhancements

- [ ] User authentication & profiles
- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Payment gateway integration
- [ ] Real driver assignment
- [ ] SMS notifications
- [ ] Mobile app (React Native)
- [ ] Offline mode support
- [ ] Advanced analytics

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

---

## 📝 License

ISC License - Feel free to use for any purpose

---

## 📧 Support

For issues or questions:
1. Check Troubleshooting section
2. Review API documentation
3. Check browser console (F12)
4. Check backend logs

---

## 🌍 Let's Build a Sustainable Future Together!

**ZeroCrumb** is committed to reducing food waste and connecting surplus with those in need. Every meal saved is a step towards a greener planet! 🌱

---

**Version:** 2.0 | **Last Updated:** May 2026

