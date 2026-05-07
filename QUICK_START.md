# 🚀 QUICK START GUIDE - ZeroCrumb v2.0

**Get your platform running in 5 minutes!**

---

## ⏱️ 5-MINUTE SETUP

### Step 1: Get API Key (2 minutes)
1. Open: https://makersuite.google.com/app/apikey
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the key (looks like: `sk-1234567890...`)

### Step 2: Create .env File (1 minute)
In VS Code:
1. Right-click `backend` folder
2. New File
3. Name it `.env`
4. Paste:
```
GEMINI_API_KEY=sk-1234567890...
PORT=5000
```
Replace with your actual API key.

### Step 3: Start Backend (1 minute)
```bash
cd backend
npm install
npm start
```

You should see:
```
✅ ZeroCrumb API Server running on port 5000
```

### Step 4: Start Frontend (1 minute)
In VS Code:
- Right-click `index.html`
- Select "Open with Live Server"

Browser opens automatically!

### Step 5: Test (1 minute)
1. Login with any email/password
2. Click "Start Rescuing"
3. Explore all pages in sidebar:
   - 🏠 Overview
   - 🏢 NGOs
   - 🍽️ Restaurants
   - 🔥 Marketplace
   - 📦 Logistics

---

## 🎯 TEST EACH FEATURE (60 seconds each)

### Test NGOs Page
```
1. Click "🏢 NGOs" in sidebar
2. Click "Use My Location"
3. See NGO map markers
4. Click any NGO card
5. Try "Donate Food" button
```

### Test Restaurants Page
```
1. Click "🍽️ Restaurants" in sidebar
2. See restaurant cards with discounts
3. Check "Flash Deals" section
4. Click "Reserve Meal" button
```

### Test Marketplace Page
```
1. Click "🔥 Marketplace" in sidebar
2. See food items with timers
3. Watch prices change as time passes
4. Click ❤️ to add to wishlist
5. Click "Reserve Meal"
```

### Test Logistics Page
```
1. Click "📦 Logistics" in sidebar
2. Click "Create Sample Order" button
3. Watch delivery simulation
4. See driver info and ETA
5. Track progress updates
```

### Test AI Chat
```
1. Go to Dashboard → Overview
2. Scroll to "Chat with ZeroCrumb"
3. Type: "I have rice and milk"
4. Get recipe suggestions
5. Try: "nearest NGO"
6. Get donation recommendations
```

---

## 🆘 IF SOMETHING DOESN'T WORK

### ❌ Backend Won't Start
```bash
# Check Node is installed
node --version

# Reinstall dependencies
cd backend
rm -rf node_modules
npm install
npm start
```

### ❌ API Key Error
```
Error: GEMINI_API_KEY not found
```
→ Make sure `backend/.env` has your actual key

### ❌ CORS Error in Browser
```
Access to XMLHttpRequest blocked by CORS
```
→ Make sure backend is running on http://localhost:5000

### ❌ Map Not Showing
→ Need internet connection for OpenStreetMap
→ Clear cache: Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)

### ❌ Chat Not Responding
→ Check backend console for errors
→ Verify GEMINI_API_KEY is valid
→ Open browser console (F12) and check for errors

---

## 📚 NEED MORE HELP?

✅ **Full Documentation**: Open `README.md` in the project
✅ **Setup Details**: See `IMPLEMENTATION_SUMMARY.md`
✅ **File Structure**: Check `FOLDER_STRUCTURE.md`
✅ **API Details**: See README.md → API Documentation section

---

## 🎊 THAT'S IT!

You now have a fully working food waste reduction platform! 🌱

### Key URLs:
- Frontend: http://localhost:8000 (or Live Server port)
- Backend: http://localhost:5000
- API Health: http://localhost:5000/health

### What You Can Do:
✅ Add ingredients to pantry
✅ Get AI recipes
✅ Find nearby NGOs
✅ Browse restaurant deals
✅ Check marketplace items
✅ Track delivery orders
✅ Donate food
✅ Save favorites

---

## 🚀 NEXT STEPS

1. **Explore Features** - Test all pages
2. **Add Data** - Use your own addresses/data
3. **Customize Design** - Edit CSS colors in any .css file
4. **Deploy** - Follow instructions in README.md
5. **Add Database** - Connect MongoDB/PostgreSQL for real data

---

## 💡 PRO TIPS

- **Local Storage**: All data saved in browser, persists after refresh
- **Sample Data**: Pre-loaded for testing, won't create real orders
- **No Sign-Up Needed**: Uses demo credentials
- **Works Offline**: Frontend works without backend (limited features)
- **Mobile Ready**: Responsive design on all devices

---

## 🎁 FILE REFERENCE

**Quick File Locations:**
- API Setup: `backend/.env`
- Styling: `*.css` files
- Logic: `*.js` files in `js/` and `pages/`
- Documentation: `README.md`

---

**Questions? Check the troubleshooting section in README.md!**

**Ready to save the planet? 🌍 Start rescuing food! 🌱**
