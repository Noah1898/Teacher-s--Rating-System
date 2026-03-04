# ⚡ QUICK START GUIDE (5 Minutes)

## The Fastest Way to Get Started

### For Windows Users

```bash
# Step 1: Open Command Prompt or PowerShell
# Navigate to the project folder

cd "C:\Users\giftl\Downloads\Sample 3\teachers_rating_system"

# Step 2: Run the startup script
run.bat

# Step 3: Open browser
# Go to: http://localhost:5000

# Step 4: Done! 🎉
```

---

### For Mac/Linux Users

```bash
# Step 1: Open Terminal
# Navigate to the project folder

cd ~/Downloads/Sample\ 3/teachers_rating_system

# Step 2: Run the startup script
chmod +x run.sh
./run.sh

# Step 3: Open browser
# Go to: http://localhost:5000

# Step 4: Done! 🎉
```

---

### For Python Experts (Any OS)

```bash
pip install -r requirements.txt
python app.py
```

---

## 🎯 What to Try First

1. **Homepage** ✅
   - Scroll and see animations
   - Try dark mode button (top-right)
   - Try language toggle

2. **Rate a Teacher** ✅
   - Click "Rate a Teacher" button
   - Fill the form
   - Click stars to rate
   - Submit

3. **View Top Teachers** ✅
   - Click "View Top Teachers"
   - See leaderboard update with your rating

4. **Admin Dashboard** ✅
   - Click "Admin Login"
   - Username: `principal`
   - Password: `admin123`
   - View statistics and analytics

---

## 📞 Need Help?

### Port Already in Use?
```bash
# Edit app.py, change line 134
app.run(debug=True, host='0.0.0.0', port=5001)  # Use 5001 instead
```

### Flask Not Installing?
```bash
pip install Flask==3.0.0 Werkzeug==3.0.0
```

### Browser Not Loading?
- Try: `http://127.0.0.1:5000` instead
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh (Ctrl+Shift+R)

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `app.py` | Backend server |
| `static/style.css` | Styling & animations |
| `static/script.js` | Interactivity |
| `templates/index.html` | Main page |
| `templates/admin_dashboard.html` | Admin panel |
| `data/ratings.txt` | Database |

---

## 🎨 Key Features

✨ **Frontend:**
- Modern glassmorphism design
- Smooth animations
- Dark/Light mode
- Tamil + English
- Mobile responsive

🐍 **Backend:**
- Flask server
- Text file database
- Analytics calculations
- Admin authentication

📊 **Admin Dashboard:**
- Teacher leaderboard
- Performance charts
- Feedback viewer
- Search functionality

---

## 🔐 Default Credentials

**Admin Panel:**
- Username: `principal`
- Password: `admin123`

---

## 📊 Test Data

The system comes with 1 sample rating. After you submit your first rating:

1. Submit a rating for any teacher
2. Click "View Top Teachers"
3. Your rating appears in the leaderboard
4. Login to admin dashboard to see full analytics

---

## 🚀 Next Steps

1. ✅ Server running?
2. 📝 Submitted a rating?
3. 👑 Logged into admin?
4. 🎨 Want to customize? See `FEATURES.md`
5. 📖 Need details? See `README.md`

---

## 💡 Pro Tips

- **Bookmark the admin page:** http://localhost:5000/admin
- **Clear data:** Delete `data/ratings.txt` and restart
- **Change teachers:** Edit `static/script.js` (line 1-20)
- **Change colors:** Edit `static/style.css` (line 12-22)

---

## 🎓 Learning Path

1. **Beginner:** Just use the website
2. **Intermediate:** Read `README.md` and `SETUP.md`
3. **Advanced:** Check `FEATURES.md` for customization
4. **Expert:** Modify code and add new features

---

**Let's get started! 🚀**

Having trouble? Make sure:
- [ ] Python 3.8+ installed
- [ ] You're in the correct directory
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Port 5000 is not in use
- [ ] You can access http://localhost:5000

**Enjoy! 🎉**
