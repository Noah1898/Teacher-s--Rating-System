# 🎨 ADVANCED FEATURES & CUSTOMIZATION GUIDE

## 1. Adding More Teachers

### Edit Teachers List

Open `static/script.js` and find the teachersData object (around line 1-20):

```javascript
const teachersData = {
    'Computer Science': [
        'Dr. Rajesh Kumar',
        'Ms. Priya Devi',
        'Mr. Arun Kumar'
    ],
    'Mechanical': [
        'Mr. Suresh Babu',
        'Dr. Karthik'
    ],
    'Electronics': [
        'Ms. Lakshmi',
        'Mr. Vinoth'
    ]
};
```

**To add a new teacher:**
```javascript
const teachersData = {
    'Computer Science': [
        'Dr. Rajesh Kumar',
        'Ms. Priya Devi',
        'Mr. Arun Kumar',
        'Dr. New Teacher'  // Add here
    ],
    'Mechanical': [
        'Mr. Suresh Babu',
        'Dr. Karthik',
        'Ms. Another Teacher'  // Add here
    ],
    'Electronics': [
        'Ms. Lakshmi',
        'Mr. Vinoth'
    ]
};
```

**To add a new department:**
```javascript
const teachersData = {
    'Computer Science': [...],
    'Mechanical': [...],
    'Electronics': [...],
    'Civil Engineering': [  // New department
        'Dr. Name 1',
        'Prof. Name 2'
    ]
};
```

---

## 2. Customize Colors & Theme

### Edit CSS Variables

Open `static/style.css` and find `:root` (around line 12-22):

```css
:root {
    --primary-color: #ff6b35;      /* Orange */
    --secondary-color: #004e89;    /* Dark Blue */
    --accent-color: #1e90ff;       /* Bright Blue */
    --danger-color: #ff4757;       /* Red */
    --success-color: #2ed573;      /* Green */
    --warning-color: #ffa502;      /* Yellow */
    --text-color: #333;
    --bg-color: #f8f9fa;
    --shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
}
```

**Example: Change primary color to purple:**
```css
--primary-color: #9d4edd;  /* Purple */
```

**Dark mode colors:**
```css
body.dark-mode {
    --text-color: #f0f0f0;
    --text-light: #b0b0b0;
    --bg-color: #1a1a1a;
    --border-color: #333;
}
```

---

## 3. Modify Contact Information

### Update Contact Details

Open `templates/index.html` and find the CONTACT US MODAL section (around line 130-160):

**Change email:**
```html
<a href="mailto:your_email@gmail.com">your_email@gmail.com</a>
```

**Change social media:**
```html
<p><strong>YouTube:</strong> your_youtube_handle</p>
<button class="btn-social" onclick="window.open('https://youtube.com/@your_handle', '_blank')">
```

---

## 4. Change Admin Credentials

### Secure Admin Login

Open `app.py` and find the login function (around line 140):

```python
@app.route('/admin-login', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        # Change these credentials
        if username == 'principal' and password == 'admin123':
```

**Change to:**
```python
if username == 'your_username' and password == 'your_strong_password':
```

Also update in `static/script.js` comments:
```javascript
// Example credentials: username / your_strong_password
```

---

## 5. Customize Animations

### Modify Animation Speed

Open `static/style.css` and search for `@keyframes`:

**Speed up modal popup:**
```css
.modal-content {
    animation: modalZoom 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);  /* Changed from 0.4s */
}
```

**Slow down hero animation:**
```css
.hero-blur {
    animation: float 8s ease-in-out infinite;  /* Changed from 6s */
}
```

---

## 6. Add Your Own Departments

### Step 1: Update JavaScript (static/script.js)

```javascript
const teachersData = {
    'Your Department': [
        'Teacher 1',
        'Teacher 2',
        'Teacher 3'
    ]
};
```

### Step 2: Update HTML (templates/index.html)

Find the Department dropdown (around line 190):

```html
<select id="department" required onchange="loadTeachers()">
    <option value="">Select Department</option>
    <option value="Your Department">Your Department</option>
</select>
```

---

## 7. Sentiment Analysis Addition

### Add Feedback Sentiment (Optional Feature)

Create `sentiment.js` in `static/`:

```javascript
function analyzeSentiment(feedback) {
    const positive = ['excellent', 'great', 'good', 'amazing', 'best'];
    const negative = ['bad', 'poor', 'terrible', 'worst', 'disappointing'];
    
    const feedbackLower = feedback.toLowerCase();
    
    let sentimentScore = 0;
    positive.forEach(word => {
        if (feedbackLower.includes(word)) sentimentScore++;
    });
    negative.forEach(word => {
        if (feedbackLower.includes(word)) sentimentScore--;
    });
    
    if (sentimentScore > 0) return 'positive';
    if (sentimentScore < 0) return 'negative';
    return 'neutral';
}
```

Link in `templates/index.html`:
```html
<script src="{{ url_for('static', filename='sentiment.js') }}"></script>
```

---

## 8. Add Export to CSV Feature

### Backend API (app.py)

```python
import csv
from flask import send_file

@app.route('/admin/export-csv')
@login_required
def export_csv():
    try:
        ratings = read_all_ratings()
        
        # Create CSV
        filename = 'ratings_export.csv'
        with open(filename, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=['Date', 'Department', 'Teacher', 'Rating', 'Feedback'])
            writer.writeheader()
            writer.writerows(ratings)
        
        return send_file(filename, as_attachment=True)
    except Exception as e:
        return f"Error: {str(e)}", 500
```

---

## 9. Add Email Notification

### Send Email on Rating

Install dependency:
```bash
pip install python-dotenv
```

Add to `app.py`:

```python
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

def send_rating_email(teacher, rating, department):
    try:
        email = os.getenv('EMAIL_ADDRESS')
        password = os.getenv('EMAIL_PASSWORD')
        
        subject = f'New Rating for {teacher}'
        body = f'Department: {department}\nRating: {rating}/5'
        
        msg = MIMEMultipart()
        msg['From'] = email
        msg['To'] = email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(email, password)
        server.send_message(msg)
        server.quit()
    except Exception as e:
        print(f"Email error: {e}")

# Call in submit_rating function:
send_rating_email(data['teacher'], data['rating'], data['department'])
```

---

## 10. Add Student Anonymous Mode

### Modify Backend (app.py)

```python
@app.route('/api/submit-rating', methods=['POST'])
def submit_rating():
    data = request.get_json()
    
    # Add anonymous field
    is_anonymous = data.get('anonymous', False)
    
    if is_anonymous:
        data['student_name'] = 'Anonymous'
    
    # Save rating with anonymity status
    return save_rating(data)
```

### Modify Frontend (templates/index.html)

```html
<div class="form-group">
    <label>
        <input type="checkbox" id="anonymous" name="anonymous" value="yes">
        Submit Anonymously
    </label>
</div>
```

---

## 11. Add "Teacher of the Month" Badge

### Update Admin Dashboard

Edit `templates/admin_dashboard.html`:

```html
{% if top_teacher.count > 10 and top_teacher.average_rating > 4.5 %}
<div class="badge" style="background: gold; color: black; font-size: 16px; padding: 15px;">
    🏆 TEACHER OF THE MONTH 🏆<br>
    {{ top_teacher.name }}
</div>
{% endif %}
```

---

## 12. Add More Statistics

### Create Analytics Page

Add to `app.py`:

```python
def get_analytics_summary():
    ratings = read_all_ratings()
    stats = calculate_teacher_stats()
    
    total_ratings = len(ratings)
    avg_all_ratings = sum([int(r.get('Rating', 0)) for r in ratings]) / total_ratings if total_ratings > 0 else 0
    total_teachers = len(stats)
    
    return {
        'total_ratings': total_ratings,
        'average_rating': avg_all_ratings,
        'total_teachers': total_teachers,
        'total_departments': len(set([r.get('Department') for r in ratings]))
    }
```

---

## 13. Customize Homepage

### Change Title & Subtitle

Edit `templates/index.html` (hero section):

```html
<h1 class="hero-title">Your Custom Title Here</h1>
<p class="hero-subtitle">Your custom subtitle here</p>
```

---

## 14. Add Footer Content

### Customize Footer

Edit `templates/index.html` (bottom):

```html
<footer class="footer">
    <p>&copy; 2026 Your Organization | Custom Footer Text</p>
</footer>
```

---

## 15. Database Migration to SQL

### Migrate from Text to SQLite

Create `migrate.py`:

```python
import sqlite3
from app import read_all_ratings

def migrate_to_sqlite():
    conn = sqlite3.connect('teachers.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE ratings (
            id INTEGER PRIMARY KEY,
            date TEXT,
            department TEXT,
            teacher TEXT,
            subject TEXT,
            rating INTEGER,
            feedback TEXT
        )
    ''')
    
    ratings = read_all_ratings()
    for rating in ratings:
        cursor.execute('''
            INSERT INTO ratings VALUES (NULL, ?, ?, ?, ?, ?, ?)
        ''', (
            rating.get('Date'),
            rating.get('Department'),
            rating.get('Teacher'),
            rating.get('Subject'),
            int(rating.get('Rating', 0)),
            rating.get('Feedback')
        ))
    
    conn.commit()
    conn.close()
    print("✅ Migration complete!")

if __name__ == '__main__':
    migrate_to_sqlite()
```

Run: `python migrate.py`

---

## 🎨 Color Palette Presets

### Professional Blue
```css
--primary-color: #1e90ff;
--secondary-color: #004e89;
```

### Vibrant Green
```css
--primary-color: #2ed573;
--secondary-color: #0d3d1a;
```

### Royal Purple
```css
--primary-color: #9d4edd;
--secondary-color: #5a189a;
```

### Modern Red
```css
--primary-color: #ff4757;
--secondary-color: #a80e3b;
```

---

## 🔧 Useful Commands

### Check Python version
```bash
python --version
```

### Reinstall dependencies
```bash
pip install -r requirements.txt --force-reinstall
```

### View error logs
```bash
# Run with more verbose output
python app.py
```

---

**Happy customizing!** 🎉
