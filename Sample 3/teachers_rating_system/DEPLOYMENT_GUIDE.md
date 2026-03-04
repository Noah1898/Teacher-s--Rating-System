# EduRate TN - Production Deployment Guide

## Overview
This guide covers deploying EduRate TN to production servers, including configuration, database setup, SSL/TLS, and monitoring.

---

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [Server Configuration](#server-configuration)
5. [Security Configuration](#security-configuration)
6. [Email Setup](#email-setup)
7. [Payment Integration](#payment-integration)
8. [Deployment Process](#deployment-process)
9. [Monitoring & Maintenance](#monitoring--maintenance)
10. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

- [ ] All code tested and working locally
- [ ] Environment variables configured (.env file created)
- [ ] Database migrations tested
- [ ] Email service configured and tested
- [ ] Payment keys obtained and configured
- [ ] SSL certificate obtained
- [ ] Domain name purchased and configured
- [ ] Backup strategy planned
- [ ] Monitoring tools set up
- [ ] Security audit completed

---

## Environment Setup

### 1. Server Requirements
- **OS**: Ubuntu 20.04 LTS or CentOS 8+
- **Python**: 3.8 or higher
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: 20GB SSD
- **Database**: MySQL 8.0+ or PostgreSQL 12+

### 2. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python and pip
sudo apt install python3 python3-pip python3-venv -y

# Install system dependencies
sudo apt install build-essential libssl-dev libffi-dev -y
sudo apt install mysql-server -y  # or postgresql

# Clone repository
git clone https://github.com/yourusername/edurattn.git
cd edurattn

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python packages
pip install -r requirements_complete.txt
```

### 3. Create .env File

```bash
# Copy example to production
cp .env.example .env

# Edit with production values
nano .env
```

---

## Database Configuration

### 1. Create Database (MySQL)

```sql
CREATE DATABASE teachers_rating_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'edurate_user'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON teachers_rating_db.* TO 'edurate_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Create Database (PostgreSQL)

```sql
CREATE DATABASE teachers_rating_db;
CREATE USER edurate_user WITH PASSWORD 'strong_password_here';
GRANT ALL PRIVILEGES ON DATABASE teachers_rating_db TO edurate_user;
```

### 3. Initialize Database

```bash
# Run migrations
python manage.py db upgrade

# OR manually create tables
python -c "
from app_v2 import app, db
with app.app_context():
    db.create_all()
    print('Database initialized')
"
```

### 4. Backup Strategy

```bash
# Daily backup (add to crontab)
0 2 * * * mysqldump -u edurate_user -p 'DATABASE_PASSWORD' teachers_rating_db | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz

# Monthly full backup
0 3 1 * * tar -czf /backups/full_backup_$(date +\%Y\%m).tar.gz /var/www/edurattn/

# Keep backups for 30 days
find /backups -name "*.sql.gz" -mtime +30 -delete
find /backups -name "*.tar.gz" -mtime +30 -delete
```

---

## Server Configuration

### 1. Install Gunicorn

```bash
# Already in requirements_complete.txt
pip install gunicorn
```

### 2. Create Systemd Service

```bash
# Create service file
sudo nano /etc/systemd/system/edurattn.service
```

Content:
```ini
[Unit]
Description=EduRate TN Web Application
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/edurattn
Environment="PATH=/var/www/edurattn/venv/bin"
ExecStart=/var/www/edurattn/venv/bin/gunicorn \
    --workers 4 \
    --worker-class sync \
    --bind unix:/var/www/edurattn/edurattn.sock \
    --access-logfile /var/log/edurattn/access.log \
    --error-logfile /var/log/edurattn/error.log \
    --log-level info \
    app_v2:app

Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

### 3. Enable Service

```bash
# Create log directory
sudo mkdir -p /var/log/edurattn
sudo chown www-data:www-data /var/log/edurattn

# Enable service
sudo systemctl daemon-reload
sudo systemctl enable edurattn
sudo systemctl start edurattn
sudo systemctl status edurattn
```

### 4. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/edurattn
```

Content:
```nginx
upstream edurattn_backend {
    server unix:/var/www/edurattn/edurattn.sock fail_timeout=0;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name edurattn.com www.edurattn.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS Server
server {
    listen 443 ssl http2;
    server_name edurattn.com www.edurattn.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/edurattn.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/edurattn.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css text/javascript application/json application/javascript;
    gzip_min_length 1000;

    # Static Files (with caching)
    location /static {
        alias /var/www/edurattn/static;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location /templates {
        alias /var/www/edurattn/templates;
        expires 7d;
    }

    # Proxy to Gunicorn
    location / {
        proxy_pass http://edurattn_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_redirect off;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    location /api {
        limit_req zone=api_limit burst=20 nodelay;
        proxy_pass http://edurattn_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 5. Enable Nginx Site

```bash
# Create symlink
sudo ln -s /etc/nginx/sites-available/edurattn /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## Security Configuration

### 1. SSL/TLS Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot certonly --nginx -d edurattn.com -d www.edurattn.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### 2. Firewall Configuration

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Block everything else
sudo ufw default deny incoming
sudo ufw default allow outgoing
```

### 3. Application Security Settings

Update `.env`:
```
FLASK_ENV=production
SECRET_KEY=generate-strong-random-key-here
SESSION_COOKIE_SECURE=True
SESSION_COOKIE_HTTPONLY=True
SESSION_COOKIE_SAMESITE=Lax
```

### 4. CORS Configuration

```python
# In app_v2.py
CORS(app, 
     origins=["https://edurattn.com", "https://www.edurattn.com"],
     methods=["GET", "POST", "PUT", "DELETE"],
     supports_credentials=True)
```

---

## Email Setup

### Gmail SMTP Configuration

```
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-specific-password
```

**Steps:**
1. Enable 2-factor authentication on Gmail
2. Generate app-specific password
3. Use that password in `.env`

### Custom Email Service (SendGrid)

```
MAIL_SERVER=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USERNAME=apikey
MAIL_PASSWORD=SG.your_sendgrid_api_key
```

---

## Payment Integration

### Stripe Setup

1. Create Stripe account
2. Get API keys from Dashboard
3. Add to `.env`:

```
STRIPE_PUBLIC_KEY=pk_live_your_public_key
STRIPE_SECRET_KEY=sk_live_your_secret_key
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

## Deployment Process

### 1. Pull Latest Code

```bash
cd /var/www/edurattn
git pull origin main
```

### 2. Update Dependencies

```bash
source venv/bin/activate
pip install -r requirements_complete.txt
```

### 3. Database Migrations

```bash
python manage.py db upgrade
```

### 4. Collect Static Files

```bash
python -c "
import os
import shutil
if os.path.exists('static'):
    shutil.copytree('static', 'static_prod', dirs_exist_ok=True)
"
```

### 5. Restart Services

```bash
# Restart Flask application
sudo systemctl restart edurattn

# Reload Nginx
sudo systemctl reload nginx

# Verify status
sudo systemctl status edurattn
sudo systemctl status nginx
```

### 6. Health Check

```bash
curl -I https://edurattn.com
curl https://edurattn.com/api/analytics
```

---

## Monitoring & Maintenance

### 1. Log Monitoring

```bash
# View application logs
tail -f /var/log/edurattn/error.log

# View Nginx logs
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log

# View system logs
sudo journalctl -u edurattn -f
```

### 2. Performance Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs -y

# Monitor processes
htop

# Monitor disk I/O
iotop

# Monitor network
nethogs
```

### 3. Setup Uptime Monitoring

```bash
# Install Prometheus
sudo apt install prometheus -y

# Configure Prometheus to monitor Flask app
# Update /etc/prometheus/prometheus.yml
```

### 4. Setup Error Tracking (Sentry)

```python
# In app_v2.py
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn=os.getenv('SENTRY_DSN'),
    integrations=[FlaskIntegration()],
    traces_sample_rate=1.0
)
```

### 5. Automated Backups

```bash
# Add to crontab
0 2 * * * /usr/local/bin/backup.sh

# Create backup script
sudo nano /usr/local/bin/backup.sh
```

Content:
```bash
#!/bin/bash
BACKUP_DIR="/backups"
DB_USER="edurate_user"
DB_PASSWORD="password"
DB_NAME="teachers_rating_db"

# Backup database
mysqldump -u $DB_USER -p$DB_PASSWORD $DB_NAME | gzip > $BACKUP_DIR/db_$(date +%Y%m%d_%H%M%S).sql.gz

# Backup application
tar -czf $BACKUP_DIR/app_$(date +%Y%m%d_%H%M%S).tar.gz /var/www/edurattn

# Keep only last 7 backups
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed at $(date)" >> /var/log/backup.log
```

---

## Troubleshooting

### Issue: Application won't start

```bash
# Check logs
sudo journalctl -u edurattn -n 50

# Test Python app
cd /var/www/edurattn
source venv/bin/activate
python -c "from app_v2 import app; print('App loaded successfully')"
```

### Issue: Database connection failed

```bash
# Check MySQL connection
mysql -u edurate_user -p -h localhost -e "SELECT 1;"

# Verify credentials in .env
cat .env | grep DATABASE_URL
```

### Issue: Email not sending

```bash
# Test SMTP connection
python -c "
import smtplib
server = smtplib.SMTP('smtp.gmail.com', 587)
server.starttls()
server.login('email@gmail.com', 'password')
server.quit()
print('SMTP connection successful')
"
```

### Issue: High memory usage

```bash
# Check Gunicorn workers
ps aux | grep gunicorn

# Reduce workers in systemd service (for low-memory servers)
# Change: --workers 2  (from 4)
```

### Issue: Nginx returning 502

```bash
# Check Gunicorn socket
ls -l /var/www/edurattn/edurattn.sock

# Restart Gunicorn
sudo systemctl restart edurattn

# Check Nginx config
sudo nginx -t
```

---

## Performance Optimization

### 1. Enable Caching

```python
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'redis'})

@app.route('/api/top-teachers')
@cache.cached(timeout=300)  # Cache for 5 minutes
def get_top_teachers():
    # ...
```

### 2. Database Query Optimization

```python
# Use eager loading
teachers = Teacher.query.options(
    joinedload(Teacher.ratings)
).all()

# Use query pagination
teachers = Teacher.query.paginate(page=1, per_page=50)
```

### 3. Static File Optimization

```bash
# Minify CSS/JavaScript
npm install -g csso-cli uglify-js

csso static/css/*.css -o static/css/style.min.css
uglifyjs static/js/*.js -o static/js/app.min.js
```

---

## Scaling Strategy

### Horizontal Scaling
- Use load balancer (HAProxy/AWS ELB)
- Deploy multiple app instances
- Use shared database (MySQL/PostgreSQL)
- Use shared session store (Redis)

### Vertical Scaling
- Increase server resources (CPU/RAM)
- Optimize database queries
- Enable caching (Redis)
- Use CDN for static files

---

## Emergency Recovery

### Database Corruption

```bash
# Restore from backup
mysql -u edurate_user -p teachers_rating_db < /backups/db_20240115.sql
```

### Application Crash

```bash
# Restart service
sudo systemctl restart edurattn

# Check logs for errors
sudo journalctl -u edurattn -n 100 --no-pager
```

### Security Breach

```bash
# Invalidate all sessions
# Regenerate SECRET_KEY
# Rotate API keys
# Audit logs in /var/log/edurattn/

# Get on-site incident response
```

---

## Maintenance Schedule

- **Daily**: Check logs, monitor alerts
- **Weekly**: Database integrity check, backup verification
- **Monthly**: Security patches, dependency updates
- **Quarterly**: Performance optimization, capacity planning
- **Annually**: Security audit, disaster recovery drill

---

## Support

For deployment assistance:
- Email: devops@edurattn.com
- Documentation: https://docs.edurattn.com
- Status Page: https://status.edurattn.com
