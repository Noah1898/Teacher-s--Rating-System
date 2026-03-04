# 🚀 SETUP & INSTALLATION GUIDE

## System Requirements

- **Python 3.8+** installed
- **pip** (Python package manager)
- **Modern web browser** (Chrome, Firefox, Edge, Safari)
- **Internet connection** (for CDN resources like Font Awesome)

---

## Step-by-Step Installation

### Step 1: Prerequisites Check

**Windows:**
```bash
python --version
pip --version
```

**Mac/Linux:**
```bash
python3 --version
pip3 --version
```

If Python is not installed, download it from [python.org](https://www.python.org/downloads/)

---

### Step 2: Navigate to Project Directory

**Windows (PowerShell/CMD):**
```bash
cd "C:\Users\giftl\Downloads\Sample 3\teachers_rating_system"
```

**Mac/Linux (Terminal):**
```bash
cd ~/Downloads/Sample\ 3/teachers_rating_system
```

---

### Step 3: Install Dependencies

**Windows:**
```bash
pip install -r requirements.txt
```

**Mac/Linux:**
```bash
pip3 install -r requirements.txt
```

Or install manually:
```bash
pip install Flask==3.0.0 Werkzeug==3.0.0
```

---

### Step 4: Run the Application

**Option A: Using Startup Script (Windows)**
```bash
run.bat
```

**Option B: Using Startup Script (Mac/Linux)**
```bash
chmod +x run.sh
./run.sh
```

**Option C: Manual Start**
```bash
python app.py
```

---

### Step 5: Open in Browser

Once the server starts, you should see:
```
* Running on http://127.0.0.1:5000
```

Open your web browser and go to:
```
http://localhost:5000
```

---

## ✅ Verification Checklist

After opening the website, verify:

- [ ] Navigation bar visible at top
- [ ] Home page displays with gradient background
- [ ] "Rate a Teacher" button opens modal
- [ ] Dark/Light mode toggle works (top-right)
- [ ] Language toggle works (EN/TN)
- [ ] Star rating system is interactive
- [ ] Form submission works
- [ ] Success message appears after rating
- [ ] Admin login accepts "principal" / "admin123"
- [ ] Admin dashboard displays statistics

---

## 🔧 Troubleshooting

### Issue: "Python is not installed"
**Solution:** Download Python from [python.org](https://www.python.org/) and ensure "Add Python to PATH" is checked during installation.

### Issue: "Flask not found" error
**Solution:**
```bash
pip install Flask==3.0.0
```

### Issue: "Port 5000 already in use"
**Solution:** Edit `app.py` line 134 and change port:
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # Change to any available port
```

### Issue: "Module not found" errors
**Solution:**
```bash
pip install -r requirements.txt --upgrade
```

### Issue: CSS/JS not loading
**Solution:** Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R) or clear browser cache.

---

## 📂 Directory Structure

After setup, your directory should look like:

```
teachers_rating_system/
├── app.py                      # Main Flask application
├── requirements.txt            # Python packages
├── run.bat                     # Windows startup script
├── run.sh                      # Mac/Linux startup script
├── README.md                   # Project documentation
├── SETUP.md                    # This file
├── static/
│   ├── style.css              # CSS (glassmorphism + animations)
│   └── script.js              # JavaScript (interactivity)
├── templates/
│   ├── index.html             # Main page
│   └── admin_dashboard.html   # Admin panel
└── data/
    └── ratings.txt            # Database (created automatically)
```

---

## 🎯 Key Features to Test

### 1. Student Rating
1. Click "Rate a Teacher"
2. Select Department
3. Pick a teacher
4. Enter subject
5. Click stars to rate
6. Write feedback
7. Submit
✅ Should show success message

### 2. View Top Teachers
1. Click "View Top Teachers"
2. Should display leaderboard
✅ Ratings should update with your submission

### 3. Admin Login
1. Click "Admin Login"
2. Username: `principal`
3. Password: `admin123`
4. Click Login
✅ Should redirect to admin dashboard

### 4. Admin Dashboard
1. View "Leading Teacher" card
2. Check teacher rankings
3. View department statistics
4. Read recent feedback
✅ All data should be from `data/ratings.txt`

### 5. Dark Mode
1. Click moon icon (top-right)
2. Interface should turn dark
3. Click again to go light
✅ Preference should persist after refresh

---

## 🌐 Network Access

### To share on local network:

Edit `app.py` line 134:
```python
app.run(debug=True, host='0.0.0.0', port=5000)
```

Find your IP address:
- **Windows:** `ipconfig` → Look for "IPv4 Address"
- **Mac/Linux:** `ifconfig` → Look for "inet"

Access from other device:
```
http://YOUR_IP_ADDRESS:5000
```

---

## 📊 Data Persistence

### Rating Storage
- Ratings are saved in `data/ratings.txt`
- Each rating contains:
  - Date
  - Department
  - Teacher Name
  - Subject
  - Rating (1-5)
  - Feedback text
- Data persists across browser refreshes and server restarts

### Viewing Raw Data
Open `data/ratings.txt` with any text editor to view all ratings.

---

## 🔐 Security Considerations

⚠️ **For Demo/Learning Use Only**

To use in production:

1. **Change Admin Credentials** (app.py):
```python
if username == 'your_new_username' and password == 'your_strong_password':
```

2. **Use Database** instead of text files
3. **Enable HTTPS/SSL**
4. **Add Input Validation**
5. **Implement Session Management**
6. **Add Rate Limiting**

---

## 🛑 Stop the Server

**Method 1:** In terminal/command prompt
```bash
Ctrl + C
```

**Method 2:** Close the terminal window

---

## 🔄 Update & Maintenance

### Clear All Ratings
Delete or rename `data/ratings.txt` and restart the server.

### Backup Data
Copy `data/ratings.txt` to another location before updates.

### Update Dependencies
```bash
pip install --upgrade -r requirements.txt
```

---

## 📞 Support

If you encounter issues:

1. Check that Python version is 3.8+
2. Ensure all dependencies are installed
3. Try restarting the server
4. Clear browser cache and hard refresh
5. Check console for error messages (F12 in browser)

---

## ✨ Next Steps

1. ✅ Setup complete - server is running
2. 📝 Submit some teacher ratings
3. 👑 Login to admin dashboard
4. 📊 View analytics and statistics
5. 🎨 Customize the design (edit `style.css`)
6. 🔧 Modify teachers list (edit `script.js` teachersData)

---

**Enjoy using Tamil Nadu Teachers Rating & Feedback System!** 🎓🌟
