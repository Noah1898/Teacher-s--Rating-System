# EduRate TN - Teacher Rating Platform
## Complete Production-Ready Application

![Version](https://img.shields.io/badge/version-2.0-green)
![Python](https://img.shields.io/badge/python-3.8+-blue)
![Flask](https://img.shields.io/badge/flask-2.3+-orange)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 📋 Overview

EduRate TN is a comprehensive teacher rating and feedback platform designed for educational institutions in Tamil Nadu. It enables students to rate and review their teachers, helping institutions maintain educational quality.

### Key Features
- ✅ **Student Registration & Authentication** - Secure user management
- ✅ **Teacher Rating System** - 5-star rating with detailed feedback
- ✅ **Advanced Analytics Dashboard** - Department-wise statistics and trends
- ✅ **Admin Panel** - Complete user and teacher management
- ✅ **Email Notifications** - Welcome emails, rating confirmations, payment receipts
- ✅ **Payment Integration** - Support for Stripe and Razorpay
- ✅ **Database Backend** - SQLAlchemy ORM with MySQL/PostgreSQL
- ✅ **Security Hardening** - CSRF protection, password hashing, rate limiting
- ✅ **RESTful API** - Comprehensive API for mobile/external apps
- ✅ **Production Ready** - Deployment guides and monitoring setup

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- MySQL 8.0+ or PostgreSQL 12+
- Git
- Virtual environment tool (venv or virtualenv)

### Installation (Development)

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/edurattn.git
cd edurattn

# 2. Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements_complete.txt

# 4. Copy environment configuration
cp .env.example .env

# 5. Initialize database (creates tables and seed data)
python init_db.py

# 6. Run development server
python app_v2.py
```

**Access the application:**
- Main Website: http://localhost:5000
- Admin Dashboard: http://localhost:5000/admin
- API Documentation: See API_DOCUMENTATION.md

**Default Credentials:**
- Admin: `admin` / `123`
- Student: `student1` / `password123`

---

## 📁 Project Structure

```
edurattn/
├── app_v2.py                      # Main Flask application (2000+ lines)
├── templates/
│   ├── index.html                 # Main website
│   ├── admin_dashboard.html        # Admin panel
│   ├── admin_login.html            # Admin login page
│   ├── register.html               # Student registration
│   └── login.html                  # Student login
├── static/
│   ├── css/
│   │   ├── theme-variables.css    # Theme color definitions
│   │   ├── theme-selector.css     # Theme switching UI
│   │   ├── premium.css            # Premium features styling
│   │   └── interactions.css        # Interactive elements
│   ├── js/
│   │   ├── auth-logic.js          # Authentication handler
│   │   ├── form-logic.js          # Form submission logic
│   │   ├── theme-system.js        # Theme management
│   │   ├── premium.js             # Modal interactions
│   │   └── interactions.js        # Event handlers
│   └── Chart.min.js               # Chart.js library
├── data/
│   └── ratings.txt                # Legacy data storage
├── logs/
│   └── app.log                    # Application logs
├── .env.example                   # Environment template
├── requirements_complete.txt       # Python dependencies
├── init_db.py                     # Database initialization script
├── API_DOCUMENTATION.md           # Complete API reference
├── DEPLOYMENT_GUIDE.md            # Production deployment guide
└── README.md                      # This file
```

---

## 🔧 Configuration

### Environment Variables (.env)

Create a `.env` file from `.env.example`:

```env
# Flask Configuration
FLASK_ENV=development
FLASK_APP=app_v2.py
SECRET_KEY=your-secret-key-change-in-production

# Database
DATABASE_URL=sqlite:///teachers_rating_system.db
# Or for MySQL: mysql+pymysql://user:password@localhost/dbname
# Or for PostgreSQL: postgresql://user:password@localhost/dbname

# Email Configuration
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-specific-password

# Payment Configuration
STRIPE_PUBLIC_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx
RAZORPAY_KEY_ID=xxxxx
RAZORPAY_KEY_SECRET=xxxxx

# Security
SESSION_COOKIE_SECURE=False
SESSION_COOKIE_HTTPONLY=True
SESSION_COOKIE_SAMESITE=Lax
```

---

## 🗄️ Database Setup

### Option 1: SQLite (Development - Default)
No setup needed, automatically creates `teachers_rating_system.db`

### Option 2: MySQL (Production)

```bash
# Create database
mysql -u root -p
CREATE DATABASE teachers_rating_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'edurate_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON teachers_rating_db.* TO 'edurate_user'@'localhost';
FLUSH PRIVILEGES;

# Update .env
DATABASE_URL=mysql+pymysql://edurate_user:strong_password@localhost/teachers_rating_db

# Initialize database
python init_db.py
```

### Option 3: PostgreSQL (Production)

```bash
# Create database
psql -U postgres
CREATE DATABASE teachers_rating_db;
CREATE USER edurate_user WITH PASSWORD 'strong_password';
GRANT ALL PRIVILEGES ON DATABASE teachers_rating_db TO edurate_user;

# Update .env
DATABASE_URL=postgresql://edurate_user:strong_password@localhost/teachers_rating_db

# Initialize database
python init_db.py
```

---

## 📧 Email Setup

### Gmail SMTP
1. Enable 2-step verification on your Google account
2. Generate an app-specific password
3. Add to `.env`:
   ```
   MAIL_USERNAME=your-email@gmail.com
   MAIL_PASSWORD=your-16-character-app-password
   ```

### SendGrid
1. Create SendGrid account
2. Generate API key
3. Add to `.env`:
   ```
   MAIL_SERVER=smtp.sendgrid.net
   MAIL_USERNAME=apikey
   MAIL_PASSWORD=SG.your_api_key
   ```

---

## 💳 Payment Integration

### Stripe Setup
1. Create Stripe account
2. Get API keys from Dashboard
3. Add to `.env`:
   ```
   STRIPE_PUBLIC_KEY=pk_live_xxxxx
   STRIPE_SECRET_KEY=sk_live_xxxxx
   ```

### Razorpay Setup (India)
1. Create Razorpay account
2. Get API keys
3. Add to `.env`:
   ```
   RAZORPAY_KEY_ID=your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   ```

---

## 📚 API Documentation

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for complete API reference.

### Popular Endpoints

```bash
# Register
POST /register
{
  "username": "student123",
  "email": "student@college.edu",
  "password": "secure_password",
  "full_name": "John Doe",
  "department": "Computer Science"
}

# Submit Rating
POST /api/submit-rating
Authorization: Bearer <session_token>
{
  "teacher_id": 1,
  "rating": 5,
  "feedback": "Excellent teacher!",
  "department": "Computer Science",
  "subject": "Data Structures"
}

# Get Top Teachers
GET /api/top-teachers?limit=10

# Admin Dashboard Stats
GET /api/admin/dashboard-stats
Authorization: Bearer <admin_token>
```

---

## 🔐 Security Features

- ✅ Password hashing with Werkzeug security
- ✅ CSRF protection with Flask-WTF
- ✅ SQL injection prevention with SQLAlchemy ORM
- ✅ Session management with secure cookies
- ✅ Rate limiting on API endpoints
- ✅ HTTPS/TLS support for production
- ✅ Environment variable protection
- ✅ Input validation on all endpoints
- ✅ CORS configuration for API access
- ✅ Secure headers (Strict-Transport-Security, X-Content-Type-Options, etc.)

---

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(80) UNIQUE NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120),
  role VARCHAR(20) DEFAULT 'student',
  department VARCHAR(50),
  is_active BOOLEAN DEFAULT True,
  email_verified BOOLEAN DEFAULT False,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Teachers Table
```sql
CREATE TABLE teachers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) UNIQUE,
  department VARCHAR(50) NOT NULL,
  subject VARCHAR(100),
  experience_years INT,
  qualifications TEXT,
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT True,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Ratings Table
```sql
CREATE TABLE ratings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  teacher_id INT NOT NULL,
  rating INT NOT NULL (1-5),
  feedback TEXT,
  year VARCHAR(10),
  semester VARCHAR(10),
  department VARCHAR(50),
  subject VARCHAR(100),
  is_anonymous BOOLEAN DEFAULT False,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id),
  UNIQUE(user_id, teacher_id, created_at)
);
```

---

## 📈 Dashboard Features

### Admin Dashboard
- **Statistics**: Total users, teachers, ratings, revenue
- **Top Teachers**: Highest-rated teachers with ratings count
- **Department Analytics**: Department-wise average ratings
- **User Management**: View/manage all users
- **Teacher Management**: Add/edit/delete teachers
- **Payment Tracking**: Monitor donations and payments
- **Email Logs**: Track notification emails sent
- **Charts**: Visual data representation with Chart.js

---

## 🧪 Testing

### Unit Tests
```bash
pytest tests/
pytest tests/test_auth.py -v
pytest tests/test_ratings.py -v
pytest tests/test_payments.py -v
```

### Integration Tests
```bash
pytest tests/integration/
```

### Test Coverage
```bash
pytest --cov=./ tests/
```

---

## 🚢 Production Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed instructions.

### Quick Deployment (Ubuntu 20.04)

```bash
# 1. Install system dependencies
sudo apt update && sudo apt install -y python3-pip python3-venv mysql-server

# 2. Clone and setup
git clone https://github.com/yourusername/edurattn.git /var/www/edurattn
cd /var/www/edurattn
python3 -m venv venv
source venv/bin/activate
pip install -r requirements_complete.txt

# 3. Configure
cp .env.example .env
# Edit .env with production values

# 4. Initialize database
python init_db.py

# 5. Run with Gunicorn
gunicorn --workers 4 --bind 0.0.0.0:5000 app_v2:app

# 6. Setup with Nginx and systemd service
# See DEPLOYMENT_GUIDE.md for complete setup
```

---

## 📊 Performance Optimization

### Caching Strategy
- Response caching (5 minutes)
- Database query caching
- Static file caching (30 days for CSS/JS)
- Redis for session storage

### Database Optimization
- Indexed queries on frequently searched columns
- Pagination for large datasets
- Connection pooling with SQLAlchemy

### Frontend Optimization
- Minified CSS/JavaScript
- Gzip compression
- Lazy loading images
- CDN for static files

---

## 🐛 Troubleshooting

### Issue: Database connection failed

```bash
# Check MySQL is running
sudo systemctl status mysql

# Verify credentials
mysql -u username -p -e "SELECT 1;"

# Check DATABASE_URL in .env
cat .env | grep DATABASE_URL
```

### Issue: Email not sending

```bash
# Test SMTP connection
python -c "
import smtplib
s = smtplib.SMTP('smtp.gmail.com', 587)
s.starttls()
s.login('email@gmail.com', 'password')
print('Success!')
"
```

### Issue: 500 Error on admin page

```bash
# Check logs
tail -f logs/app.log

# Test database
python -c "from app_v2 import db; print(db.engine.url)"
```

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 👥 Team

- **Project Lead**: Your Name
- **Backend Development**: Your Name
- **Frontend Development**: Your Name
- **Database Architecture**: Your Name
- **DevOps & Deployment**: Your Name

---

## 📞 Support

- **Email**: support@edurattn.com
- **Phone**: +91-XXXX-XXXXXX
- **Documentation**: https://docs.edurattn.com
- **GitHub Issues**: https://github.com/yourusername/edurattn/issues
- **Live Chat**: https://edurattn.com/support

---

## 🎯 Roadmap

### v2.1 (Q1 2024)
- [ ] Mobile app (iOS/Android)
- [ ] Advanced search filters
- [ ] Detailed analytics reports
- [ ] Teacher profile pages

### v2.2 (Q2 2024)
- [ ] Real-time notifications
- [ ] Discussion forums
- [ ] Teacher response to feedback
- [ ] Batch upload (teachers/departments)

### v2.3 (Q3 2024)
- [ ] Machine learning insights
- [ ] Predictive analytics
- [ ] Multi-language support
- [ ] Offline functionality

### v3.0 (Q4 2024)
- [ ] AI-powered recommendations
- [ ] Advanced gamification
- [ ] Integration with academic systems
- [ ] White-label solution

---

## 🔄 Version History

### v2.0 (Current)
- Complete rewrite with database backend
- User authentication system
- Payment integration
- Email notifications
- Advanced analytics
- API documentation
- Production deployment guide

### v1.0
- Frontend-only version
- Text file storage
- Basic rating system
- Theme system

---

## 💡 Acknowledgments

- Flask documentation and community
- SQLAlchemy ORM
- Chart.js for data visualization
- Bootstrap for responsive design
- Font Awesome for icons

---

## 📜 Legal

### Terms of Service
Users must agree to rate teachers honestly and constructively. Abusive or inappropriate ratings will be removed.

### Privacy Policy
User data is encrypted and never shared with third parties. Email addresses are used only for notifications.

### Data Retention
- Active user data: Retained indefinitely
- Inactive user data (1+ year): Can be deleted upon request
- Backups: Kept for 30 days

---

## 🌟 Star History

![Star History Chart](https://api.star-history.com/svg?repos=yourusername/edurattn&type=Date)

---

**Made with ❤️ for educational excellence in Tamil Nadu**
