# 🗺️ PROJECT STRUCTURE & FILE MAP

```
teachers_rating_system/
│
├── 🚀 STARTUP SCRIPTS
│   ├── run.bat                    # Windows: Double-click to start
│   └── run.sh                     # Mac/Linux: ./run.sh
│
├── 🐍 BACKEND
│   └── app.py                     # Flask server (340 lines)
│       ├── Routes (/)
│       ├── APIs (/api/*)
│       ├── Admin (/admin*)
│       └── Functions (save/read/calc)
│
├── 🎨 FRONTEND (HTML/CSS/JS)
│   ├── static/
│   │   ├── style.css              # Styling (900 lines)
│   │   │   ├── Variables (colors, fonts)
│   │   │   ├── Components (nav, modal, form)
│   │   │   ├── Animations (zoom, fade, float)
│   │   │   └── Responsive (mobile, tablet)
│   │   │
│   │   └── script.js              # Interactivity (450 lines)
│   │       ├── Theme toggle
│   │       ├── Language toggle
│   │       ├── Modal controls
│   │       ├── Rating system
│   │       ├── Form submission
│   │       ├── Admin login
│   │       └── Utilities
│   │
│   └── templates/
│       ├── index.html             # Main page (400 lines)
│       │   ├── Navigation bar
│       │   ├── Hero section
│       │   ├── 6 Modals
│       │   │   ├── About Us
│       │   │   ├── Contact Us
│       │   │   ├── Support Us
│       │   │   ├── Admin Login
│       │   │   ├── Rate Teacher
│       │   │   └── Success
│       │   └── Footer
│       │
│       └── admin_dashboard.html   # Admin panel (500 lines)
│           ├── Sidebar
│           ├── Statistics cards
│           ├── Top teacher card
│           ├── Leaderboard table
│           ├── Charts
│           └── Recent feedback
│
├── 💾 DATA
│   └── data/
│       └── ratings.txt            # Database (auto-created)
│           └── Format:
│               Date, Department, Teacher, Rating, Feedback
│
├── ⚙️ CONFIGURATION
│   └── requirements.txt           # Python packages
│       ├── Flask==3.0.0
│       └── Werkzeug==3.0.0
│
└── 📚 DOCUMENTATION
    ├── INDEX.md                   # 👈 START HERE
    ├── QUICKSTART.md              # 5-minute setup
    ├── SETUP.md                   # Installation guide
    ├── README.md                  # Project overview
    ├── FEATURES.md                # Customization
    ├── PROJECT_OVERVIEW.md        # Full specs
    ├── COMPLETION_CHECKLIST.md    # What's done
    └── PROJECT_STRUCTURE.md       # This file
```

---

## 📊 File Access Guide

### To Change...

**Colors & Styling**
→ Open: `static/style.css` (Lines 12-22)

**Teachers List**
→ Open: `static/script.js` (Lines 1-20)

**Website Content**
→ Open: `templates/index.html`

**Admin Layout**
→ Open: `templates/admin_dashboard.html`

**Backend Logic**
→ Open: `app.py`

**Dependencies**
→ Open: `requirements.txt`

---

## 🔄 How Files Interact

```
User Browser
    │
    ├─→ Requests: http://localhost:5000
    │
    └─→ Flask Server (app.py)
        ├─→ Renders: templates/index.html
        │   ├─ Linked CSS: static/style.css
        │   └─ Linked JS: static/script.js
        │
        ├─→ API: POST /api/submit-rating
        │   └─ Saves to: data/ratings.txt
        │
        ├─→ Page: GET /admin
        │   ├─ Renders: templates/admin_dashboard.html
        │   ├─ Reads from: data/ratings.txt
        │   └─ Calculates: Statistics
        │
        └─→ API: GET /api/top-teachers
            ├─ Reads: data/ratings.txt
            ├─ Calculates: Rankings
            └─ Returns: JSON
```

---

## 🎯 Component Breakdown

### HTML Files (2)
| File | Lines | Purpose |
|------|-------|---------|
| index.html | 400+ | Student interface |
| admin_dashboard.html | 500+ | Admin analytics |

### CSS File (1)
| File | Lines | Includes |
|------|-------|----------|
| style.css | 900+ | All styling |

### JavaScript File (1)
| File | Lines | Includes |
|------|-------|----------|
| script.js | 450+ | All interactivity |

### Python File (1)
| File | Lines | Includes |
|------|-------|----------|
| app.py | 340+ | All backend |

---

## 📈 Lines of Code Distribution

```
Frontend (1200 lines)
├── HTML: 400 lines (33%)
├── CSS: 900 lines (75%)
└── JS: 450 lines (37%)

Backend (340 lines)
└── Python: 340 lines (100%)

Documentation (1000+ lines)
├── README: 250 lines
├── SETUP: 300 lines
├── FEATURES: 400 lines
└── Other: 50 lines each
```

---

## 🌐 URL Routes

```
http://localhost:5000/
├── / → Home page (index.html)
├── /admin → Admin dashboard (requires login)
├── /admin-login → Admin login page
├── /admin/logout → Clear session & redirect
│
└── /api/ → JSON endpoints
    ├── POST /api/submit-rating
    ├── GET /api/top-teachers
    ├── GET /api/all-ratings
    ├── GET /api/teacher-stats
    ├── GET /api/department-stats
    ├── GET /api/search-teacher
    └── GET /api/filter-department
```

---

## 🎨 Component Types

### Modals (6 total)
```
index.html
├── aboutModal
├── contactModal
├── supportModal
├── adminLoginModal
├── rateTeacherModal
├── successModal
└── thankYouModal
```

### Forms
```
index.html
├── adminForm (username, password)
└── ratingForm (department, teacher, rating, feedback)

admin_dashboard.html
├── Search input
└── Filter select
```

### Tables
```
admin_dashboard.html
├── Leaderboard table
├── All teachers table
└── Recent feedback list
```

---

## 📱 Responsive Breakpoints

```
static/style.css
│
├── Desktop (1024px+)
│   └── Full layout
│
├── Tablet (768-1023px)
│   └── Adjusted layout
│
└── Mobile (<768px)
    └── Stacked layout
```

---

## 🔐 Session Management

```
app.py
│
├── session['admin_logged_in'] → Boolean
├── session['admin_username'] → String
│
└── @login_required decorator
    └── Checks session before allowing access
```

---

## 💾 Data Files

```
data/
│
└── ratings.txt
    ├── Format: Text file
    ├── Structure: Separated by dashes
    ├── Persistence: After refresh ✅
    ├── Backup: Copy to safe location
    └── Modification: Edit manually if needed
```

---

## 🎯 Key Modules

### JavaScript Modules
```javascript
script.js
├── Theme (Dark/Light mode)
├── Language (EN/TN)
├── Modals (6 popup windows)
├── Forms (Validation & submission)
├── Ratings (Star system)
├── Admin (Login & validation)
├── UI Effects (Animations)
└── Utilities (Helpers)
```

### Python Modules
```python
app.py
├── Flask app setup
├── Routes (GET/POST)
├── APIs (JSON endpoints)
├── Functions (Save/Read/Calculate)
├── Authentication (Login)
├── Data processing (Rankings)
└── Error handling
```

---

## 🚀 Deployment Map

```
Local Development
    │
    ├── Install: pip install -r requirements.txt
    ├── Run: python app.py
    └── Access: http://localhost:5000

Production Deployment
    │
    ├── Use: Gunicorn/uWSGI
    ├── Serve: Nginx/Apache
    ├── Secure: HTTPS/SSL
    ├── Store: Database (not text file)
    ├── Scale: Multiple instances
    └── Monitor: Logging & alerts
```

---

## 📊 File Statistics

```
Total Project
├── Files: 13
├── Directories: 3
├── Code Lines: 2000+
├── Docs Lines: 1000+
├── Total Size: ~150KB
└── Status: ✅ Complete
```

---

## 🔍 Search Guide

### Find specific feature:
1. Search in `static/script.js` for JavaScript functions
2. Search in `static/style.css` for styling
3. Search in `app.py` for backend logic
4. Search in `templates/` for HTML elements

### Example searches:
- "star rating" → `script.js` line ~150
- "glassmorphism" → `style.css` line ~50
- "admin authentication" → `app.py` line ~140
- "modal" → `index.html` multiple locations

---

## ✅ Quick Checklist for New Developers

- [ ] Read INDEX.md first
- [ ] Review QUICKSTART.md
- [ ] Install dependencies
- [ ] Run application
- [ ] Test all features
- [ ] Review code structure
- [ ] Check comments in code
- [ ] Read FEATURES.md for customization
- [ ] Make your changes
- [ ] Test modifications
- [ ] Share & enjoy!

---

**Everything is organized and ready!** 🎉

Start with `INDEX.md` to navigate the project.
