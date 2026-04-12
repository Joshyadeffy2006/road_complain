# Road Damage Registration & Login Guide - தமிழ்

## 🔧 எப்படி কাজ செய்கிறது? (How It Works?)

### Front-end (React) - `src/` folder:
1. **Login.jsx** - Login page
2. **Register.jsx** - Registration page  
3. **AuthContext.jsx** - User data & token store பண்ணுகிறது

### Back-end (Node.js) - `server/` folder:
1. **index.js** - Login & Register API endpoints
2. **models/User.js** - User database schema & password hashing

---

## ✅ Registration செய்ய வேண்டிய Steps:

### Step 1️⃣ : Registration Page ல் போ
```
http://localhost:3000/register
```

### Step 2️⃣ : Form fill பண்ணு
- **Email** - உன் email enter பண்ணு
- **Password** - Strong password (8+ characters)
- **Account Type** - Select பண்ணு:
  - ✅ Citizen / User (Report complaints)
  - ✅ Government Admin (Manage complaints)

### Step 3️⃣ : "Register Now" button click
```
✓ Success → Automatically login page ல செல்லுவ
✗ Error → Check these:
  - Email already exists
  - Password too weak
  - Server not running
```

---

## ✅ Login செய்ய வேண்டிய Steps:

### Step 1️⃣ : Login Page ல् போ
```
http://localhost:3000/login
```

### Step 2️⃣ : Credentials enter பண்ணु
- **Email** - Registration ல् use பண்ணின email
- **Password** - Correct password

### Step 3️⃣ : Login button click
```
✓ Success → Dashboard redirect ஆகুவ
✗ Error → "Invalid email or password" message
```

---

## 🔴 Common Errors & Solutions:

### ❌ Error 1: "Invalid email or password"
**Reason:**
- Wrong password type பண்ணினாய்
- Email spelling error
- Database में user नहीं है

**Solution:**
```
1. Email spelling check पणु
2. Password correct पडु करு
3. "Register here" click गरु ne new account बनु
```

### ❌ Error 2: "Registration failed. Email might already be in use"
**Reason:**
- Same email पहले register भएको छ

**Solution:**
```
1. Different email use पणु
2. या फिर login page ल जा
```

### ❌ Error 3: Server से connect नहीं हो रहा
**Reason:**
- Server not running
- MongoDB not connected

**Solution:**
```
// Terminal ल खुल्लु
cd server
npm install
node index.js

// Expected output:
// Server running on http://localhost:5000
// Connected to MongoDB
```

### ❌ Error 4: CORS Error (localhost:3000 cannot access localhost:5000)
**Reason:**
- CORS settings गलत हो गएको

**Solution:**
```
// server/index.js में check पणु:
app.use(cors()); // यो line हैना दिंन्छ?
```

---

## 🧪 Testing करने के लिए Steps:

### 1️⃣ Frontend Start गर
```powers hell
npm run dev
// Browser ल खुल्लु: http://localhost:5000
```

### 2️⃣ Backend Start गर (Different Terminal)
```powershell
cd server
node index.js
// Output: Server running on http://localhost:5000
```

### 3️⃣ Test Registration:
```
1. http://localhost:5000/register ल जा
2. Email: test@gmail.com
3. Password: Test@1234
4. Role: User
5. Click "Register Now"
6. Check browser console (F12) for errors
```

### 4️⃣ Test Login:
```
1. http://localhost:5000/login ल जा
2. Same email & password enter पणु
3. Click "Login to Portal"
4. Check if आप dashboard redirect हुआ
```

---

## 🔍 Debug करने के Steps:

### Browser Console (F12) में check पणु:
```javascript
// 1. Token store हुआ कि नहीं?
localStorage.getItem('token')
// Output: "eyJhbGciOiJIUzI1NiI..." (long string)

// 2. User data store हुआ कि नहीं?
localStorage.getItem('user')
// Output: {"_id":"...","email":"...","role":"..."}

// 3. Network errors देंखु?
// Console tab में देंखु - red errors दिशेग तर कहाँ
```

### Server Console (Terminal) में check पणु:
```
1. "Connected to MongoDB" message दिशेग कि नहीं?
2. POST /api/register request आ रहा है कि नहीं?
3. POST /api/login request आ रहा है कि नहीं?
4. Any error messages दिशेग?
```

---

## 📊 Database Check करने के लिए:

### MongoDB Compass खोल (GUI Tool)
```
1. Connection: mongodb://localhost:27017
2. Database: road_damage_db
3. Collection: users
4. Check: New users registered हुए कि नहीं?
```

---

## 🚀 Complete Workflow Diagram:

```
Registration:
┌─────────────────────────────────────────────│
│ User fills form (Register.jsx)               │
│ Email, Password, Role select करता है        │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ API Call: POST /api/register                 │
│ Payment करता है: {email, password, role}      │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ Server में User.js model                     │
│ Password bcrypt से hash होता है             │
│ Database में save होता है                   │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ Success response आता है                     │
│ Automatically login page redirect            │
└─────────────────────────────────────────────│


Login:
┌─────────────────────────────────────────────│
│ User fills form (Login.jsx)                  │
│ Email & Password enter करता है              │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ API Call: POST /api/login                    │
│ Payment करता है: {email, password}           │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ Server में:                                  │
│ 1. Email से user ढूंढता है                  │
│ 2. Password compare करता है (bcrypt)        │
│ 3. JWT token generate करता है              │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ Response: {token, user}                      │
│ AuthContext में store होता है               │
│ localStorage में save होता है               │
└─────────────────────────────────────────────│
                    ↓
┌─────────────────────────────────────────────│
│ Dashboard या Admin Panel redirect होता है  │
└─────────────────────────────────────────────│
```

---

## 💾 Important Files:

| File | Purpose |
|------|---------|
| `src/pages/Login.jsx` | Login form UI |
| `src/pages/Register.jsx` | Registration form UI |
| `src/context/AuthContext.jsx` | User state management |
| `src/services/api.js` | API communication |
| `server/index.js` | Login/Register endpoints |
| `server/models/User.js` | User model & password hashing |

---

## ⚠️ Important Notes:

1. **Email must be unique** - Same email 2 times register नही हो सकता
2. **Password is hashed** - Database में plain password नहीं है
3. **Token expires नहीं करता** - Page reload होने तक valid रहता है
4. **CORS enabled है** - Frontend & Backend different ports ल काम करता है

---

## 🔨 Fix बूदेंको Commands:

```powershell
# Run कर ने न एक नया terminal्ठ:

# 1. Frontend start गर
npm run dev

# 2. दूसरा terminal खोल, server star गर
cd server
npm install  # अगर modules नहीं हैं तर
node index.js

# 3. MongoDB चल रहा संक कि नहीं?
# Windows: Services में MongoDB check गर
# या MongoDB Compass खोल
```

---

## 📞 Issue Track करे:

अगर अभी भी error आ रहा है तर:

```
1. Server console error message send पणु
2. Browser (F12) console error send पणु
3. Network tab में API request/response check पणु
4. MongoDB में user entry दिशेग कि नहीं check पणु
```

---

**Good Luck! 🎉 Happy Coding!**
