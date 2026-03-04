"""
EduRate TN - Complete Flask Application
Enhanced with Database, Security, Email, Payments, and Analytics
Production-Ready with comprehensive features
"""

from flask import Flask, render_template, request, jsonify, redirect, session, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from flask_wtf.csrf import CSRFProtect
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import os
import json
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from functools import wraps
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# ===== FLASK APP CONFIGURATION =====
app = Flask(__name__)

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    'DATABASE_URL',
    'sqlite:///teachers_rating_system.db'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SQLALCHEMY_ECHO'] = True

# Security Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production-12345')
app.config['SESSION_COOKIE_SECURE'] = True
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=7)

# Email Configuration
app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', True)
app.config['MAIL_USERNAME'] = os.getenv('MAIL_USERNAME')
app.config['MAIL_PASSWORD'] = os.getenv('MAIL_PASSWORD')
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@edurattn.com')

# Stripe Configuration
STRIPE_PUBLIC_KEY = os.getenv('STRIPE_PUBLIC_KEY')
STRIPE_SECRET_KEY = os.getenv('STRIPE_SECRET_KEY')

# Initialize Extensions
db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
csrf = CSRFProtect(app)
CORS(app)

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ===== DATABASE MODELS =====

class User(UserMixin, db.Model):
    """User Model for Authentication"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(120))
    role = db.Column(db.String(20), default='student')  # student, admin, teacher
    department = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    email_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    ratings = db.relationship('Rating', backref='user', lazy=True, cascade='all, delete-orphan')
    payments = db.relationship('Payment', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Verify password"""
        return check_password_hash(self.password_hash, password)
    
    def __repr__(self):
        return f'<User {self.username}>'


class Teacher(db.Model):
    """Teacher Model"""
    __tablename__ = 'teachers'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, index=True)
    email = db.Column(db.String(120), unique=True)
    department = db.Column(db.String(50), nullable=False, index=True)
    subject = db.Column(db.String(100))
    experience_years = db.Column(db.Integer)
    qualifications = db.Column(db.Text)
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    ratings = db.relationship('Rating', backref='teacher', lazy=True, cascade='all, delete-orphan')
    
    def get_average_rating(self):
        """Calculate average rating"""
        if not self.ratings:
            return 0
        return round(sum(r.rating for r in self.ratings) / len(self.ratings), 2)
    
    def get_total_ratings(self):
        """Get total number of ratings"""
        return len(self.ratings)
    
    def __repr__(self):
        return f'<Teacher {self.name}>'


class Rating(db.Model):
    """Teacher Rating Model"""
    __tablename__ = 'ratings'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    teacher_id = db.Column(db.Integer, db.ForeignKey('teachers.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    feedback = db.Column(db.Text)
    year = db.Column(db.String(10))
    semester = db.Column(db.String(10))
    department = db.Column(db.String(50))
    subject = db.Column(db.String(100))
    is_anonymous = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    
    __table_args__ = (
        db.UniqueConstraint('user_id', 'teacher_id', 'created_at', name='unique_user_teacher_rating'),
    )
    
    def __repr__(self):
        return f'<Rating {self.teacher_id}: {self.rating}/5>'


class Payment(db.Model):
    """Payment Model for Donations"""
    __tablename__ = 'payments'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(3), default='INR')
    payment_method = db.Column(db.String(50))  # UPI, NET_BANKING, CARD, PAYPAL
    transaction_id = db.Column(db.String(255), unique=True)
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    def __repr__(self):
        return f'<Payment {self.id}: {self.amount} {self.status}>'


class DepartmentStatistics(db.Model):
    """Department Statistics Cache"""
    __tablename__ = 'department_statistics'
    
    id = db.Column(db.Integer, primary_key=True)
    department = db.Column(db.String(50), unique=True, index=True)
    average_rating = db.Column(db.Float, default=0)
    total_ratings = db.Column(db.Integer, default=0)
    total_teachers = db.Column(db.Integer, default=0)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<DeptStats {self.department}: {self.average_rating}>'


class EmailLog(db.Model):
    """Email Notification Log"""
    __tablename__ = 'email_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    recipient_email = db.Column(db.String(120), index=True)
    subject = db.Column(db.String(255))
    email_type = db.Column(db.String(50))  # welcome, rating_submitted, payment_received
    status = db.Column(db.String(20), default='sent')  # sent, failed
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<EmailLog {self.id}: {self.email_type}>'


# ===== LOGIN MANAGER =====

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


# ===== EMAIL SERVICE =====

class EmailService:
    """Email notification service"""
    
    @staticmethod
    def send_email(recipient, subject, html_body, email_type='general'):
        """Send email"""
        try:
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = app.config['MAIL_DEFAULT_SENDER']
            msg['To'] = recipient
            
            msg.attach(MIMEText(html_body, 'html'))
            
            with smtplib.SMTP(app.config['MAIL_SERVER'], app.config['MAIL_PORT']) as server:
                if app.config['MAIL_USE_TLS']:
                    server.starttls()
                server.login(app.config['MAIL_USERNAME'], app.config['MAIL_PASSWORD'])
                server.send_message(msg)
            
            # Log email
            log = EmailLog(
                recipient_email=recipient,
                subject=subject,
                email_type=email_type,
                status='sent'
            )
            db.session.add(log)
            db.session.commit()
            
            logger.info(f'Email sent to {recipient}: {subject}')
            return True
        except Exception as e:
            logger.error(f'Error sending email: {str(e)}')
            log = EmailLog(
                recipient_email=recipient,
                subject=subject,
                email_type=email_type,
                status='failed'
            )
            db.session.add(log)
            db.session.commit()
            return False
    
    @staticmethod
    def send_welcome_email(user):
        """Send welcome email to new user"""
        html_body = f"""
        <html>
            <body style="font-family: Arial, sans-serif;">
                <h2>Welcome to EduRate TN!</h2>
                <p>Hello {user.full_name},</p>
                <p>Thank you for joining our teacher rating platform.</p>
                <p>You can now:</p>
                <ul>
                    <li>Rate your teachers</li>
                    <li>Share constructive feedback</li>
                    <li>View top-rated teachers</li>
                    <li>Help improve educational quality</li>
                </ul>
                <p><a href="http://localhost:5000/">Visit EduRate TN</a></p>
                <p>Best regards,<br/>EduRate TN Team</p>
            </body>
        </html>
        """
        return EmailService.send_email(
            user.email,
            'Welcome to EduRate TN - Teacher Rating Platform',
            html_body,
            'welcome'
        )
    
    @staticmethod
    def send_rating_confirmation(user, teacher):
        """Send rating confirmation email"""
        html_body = f"""
        <html>
            <body style="font-family: Arial, sans-serif;">
                <h2>Rating Submitted Successfully</h2>
                <p>Hello {user.full_name},</p>
                <p>Your rating for <strong>{teacher.name}</strong> has been recorded.</p>
                <p>Thank you for contributing to educational excellence!</p>
                <p><a href="http://localhost:5000/">View All Ratings</a></p>
                <p>Best regards,<br/>EduRate TN Team</p>
            </body>
        </html>
        """
        return EmailService.send_email(
            user.email,
            f'Rating Submitted: {teacher.name}',
            html_body,
            'rating_submitted'
        )
    
    @staticmethod
    def send_payment_confirmation(user, payment):
        """Send payment confirmation email"""
        html_body = f"""
        <html>
            <body style="font-family: Arial, sans-serif;">
                <h2>Payment Received</h2>
                <p>Hello {user.full_name},</p>
                <p>Thank you for your generous donation of <strong>₹{payment.amount}</strong>!</p>
                <p>Transaction ID: <strong>{payment.transaction_id}</strong></p>
                <p>Your contribution helps us maintain and improve EduRate TN.</p>
                <p>Best regards,<br/>EduRate TN Team</p>
            </body>
        </html>
        """
        return EmailService.send_email(
            user.email,
            f'Payment Confirmation - ₹{payment.amount}',
            html_body,
            'payment_received'
        )


# ===== UTILITY FUNCTIONS =====

def update_department_stats(department):
    """Update department statistics cache"""
    ratings = db.session.query(Rating).filter(Rating.department == department).all()
    teachers = db.session.query(Teacher).filter(Teacher.department == department).all()
    
    stats = DepartmentStatistics.query.filter_by(department=department).first()
    
    if not stats:
        stats = DepartmentStatistics(department=department)
    
    if ratings:
        avg_rating = sum(r.rating for r in ratings) / len(ratings)
        stats.average_rating = round(avg_rating, 2)
        stats.total_ratings = len(ratings)
    
    stats.total_teachers = len(teachers)
    
    db.session.add(stats)
    db.session.commit()
    
    logger.info(f'Updated statistics for {department}')


def get_analytics_data():
    """Get comprehensive analytics data"""
    total_users = User.query.count()
    total_teachers = Teacher.query.count()
    total_ratings = Rating.query.count()
    total_revenue = db.session.query(db.func.sum(Payment.amount)).filter(
        Payment.status == 'completed'
    ).scalar() or 0
    
    # Top rated teachers
    top_teachers = db.session.query(
        Teacher,
        db.func.avg(Rating.rating).label('avg_rating'),
        db.func.count(Rating.id).label('total_ratings')
    ).outerjoin(Rating).group_by(Teacher.id).order_by(
        db.desc('avg_rating')
    ).limit(10).all()
    
    # Department stats
    dept_stats = DepartmentStatistics.query.order_by(
        db.desc(DepartmentStatistics.average_rating)
    ).all()
    
    return {
        'total_users': total_users,
        'total_teachers': total_teachers,
        'total_ratings': total_ratings,
        'total_revenue': total_revenue,
        'top_teachers': top_teachers,
        'department_stats': dept_stats
    }


# ===== AUTHENTICATION ROUTES =====

@app.route('/register', methods=['GET', 'POST'])
def register():
    """User registration"""
    if request.method == 'POST':
        data = request.get_json()
        
        # Validation
        if not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'success': False, 'message': 'Username already exists'}), 400
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'success': False, 'message': 'Email already exists'}), 400
        
        # Create user
        user = User(
            username=data['username'],
            email=data['email'],
            full_name=data.get('full_name', ''),
            department=data.get('department', '')
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        # Send welcome email
        EmailService.send_welcome_email(user)
        
        logger.info(f'New user registered: {user.username}')
        
        return jsonify({
            'success': True,
            'message': 'Registration successful! Check your email for verification.'
        }), 201
    
    return render_template('register.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    """User login"""
    if request.method == 'POST':
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        user = User.query.filter_by(username=username).first()
        
        if user and user.check_password(password):
            login_user(user, remember=data.get('remember', False))
            session.permanent = True
            logger.info(f'User logged in: {username}')
            return jsonify({'success': True, 'message': 'Login successful'}), 200
        
        logger.warning(f'Failed login attempt for: {username}')
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
    
    return render_template('login.html')


@app.route('/logout')
@login_required
def logout():
    """User logout"""
    logout_user()
    logger.info(f'User logged out: {current_user.username}')
    return redirect('/')


# ===== MAIN ROUTES =====

@app.route('/')
def index():
    """Home page"""
    return render_template('index.html')


@app.route('/admin')
def admin_dashboard():
    """Admin dashboard"""
    try:
        logger.info('🔄 Admin dashboard route accessed')
        return render_template('admin_dashboard.html')
    except Exception as e:
        logger.error(f'❌ Error loading admin dashboard: {e}')
        return jsonify({
            'success': False,
            'message': f'Error loading admin dashboard: {str(e)}'
        }), 500


# ===== RATING API ROUTES =====

@app.route('/api/submit-rating', methods=['POST'])
@login_required
def submit_rating():
    """Submit teacher rating"""
    try:
        data = request.get_json()
        
        # Validate
        if not data.get('teacher_id') or not data.get('rating'):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        teacher = Teacher.query.get(data['teacher_id'])
        if not teacher:
            return jsonify({'success': False, 'message': 'Teacher not found'}), 404
        
        # Create rating
        rating = Rating(
            user_id=current_user.id,
            teacher_id=teacher.id,
            rating=int(data['rating']),
            feedback=data.get('feedback', ''),
            year=data.get('year', ''),
            semester=data.get('semester', ''),
            department=data.get('department', ''),
            subject=data.get('subject', ''),
            is_anonymous=data.get('is_anonymous', False)
        )
        
        db.session.add(rating)
        db.session.commit()
        
        # Send confirmation email
        EmailService.send_rating_confirmation(current_user, teacher)
        
        # Update department stats
        update_department_stats(teacher.department)
        
        logger.info(f'Rating submitted by {current_user.username} for {teacher.name}')
        
        return jsonify({
            'success': True,
            'message': 'Rating submitted successfully'
        }), 201
    
    except Exception as e:
        logger.error(f'Error submitting rating: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/top-teachers')
def get_top_teachers():
    """Get top rated teachers"""
    try:
        limit = request.args.get('limit', 10, type=int)
        
        top_teachers = db.session.query(
            Teacher,
            db.func.avg(Rating.rating).label('avg_rating'),
            db.func.count(Rating.id).label('total_ratings')
        ).outerjoin(Rating).group_by(Teacher.id).order_by(
            db.desc('avg_rating')
        ).limit(limit).all()
        
        result = []
        for teacher, avg_rating, total_ratings in top_teachers:
            result.append({
                'id': teacher.id,
                'name': teacher.name,
                'department': teacher.department,
                'subject': teacher.subject,
                'average_rating': avg_rating or 0,
                'total_ratings': total_ratings or 0
            })
        
        return jsonify({
            'success': True,
            'teachers': result
        }), 200
    
    except Exception as e:
        logger.error(f'Error fetching top teachers: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/department-stats')
def get_department_stats():
    """Get department statistics"""
    try:
        stats = DepartmentStatistics.query.order_by(
            db.desc(DepartmentStatistics.average_rating)
        ).all()
        
        result = [
            {
                'department': s.department,
                'average_rating': s.average_rating,
                'total_ratings': s.total_ratings,
                'total_teachers': s.total_teachers
            }
            for s in stats
        ]
        
        return jsonify({
            'success': True,
            'departments': result
        }), 200
    
    except Exception as e:
        logger.error(f'Error fetching department stats: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/analytics')
@login_required
def get_analytics():
    """Get comprehensive analytics data (admin only)"""
    if current_user.role != 'admin':
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    try:
        analytics = get_analytics_data()
        return jsonify({
            'success': True,
            'analytics': {
                'total_users': analytics['total_users'],
                'total_teachers': analytics['total_teachers'],
                'total_ratings': analytics['total_ratings'],
                'total_revenue': analytics['total_revenue']
            }
        }), 200
    
    except Exception as e:
        logger.error(f'Error fetching analytics: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


# ===== PAYMENT API ROUTES =====

@app.route('/api/payment/create', methods=['POST'])
@login_required
def create_payment():
    """Create payment for donation"""
    try:
        data = request.get_json()
        
        amount = data.get('amount')
        payment_method = data.get('payment_method')
        
        if not amount or not payment_method:
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        # Create payment record
        payment = Payment(
            user_id=current_user.id,
            amount=float(amount),
            payment_method=payment_method
        )
        
        db.session.add(payment)
        db.session.commit()
        
        logger.info(f'Payment created: {payment.id} for user {current_user.username}')
        
        return jsonify({
            'success': True,
            'message': 'Payment initiated',
            'payment_id': payment.id
        }), 201
    
    except Exception as e:
        logger.error(f'Error creating payment: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/payment/<int:payment_id>/confirm', methods=['POST'])
@login_required
def confirm_payment(payment_id):
    """Confirm payment completion"""
    try:
        payment = Payment.query.get(payment_id)
        
        if not payment or payment.user_id != current_user.id:
            return jsonify({'success': False, 'message': 'Payment not found'}), 404
        
        payment.status = 'completed'
        payment.transaction_id = f'TXN-{payment.id}-{datetime.utcnow().timestamp()}'
        payment.completed_at = datetime.utcnow()
        
        db.session.commit()
        
        # Send confirmation email
        EmailService.send_payment_confirmation(current_user, payment)
        
        logger.info(f'Payment confirmed: {payment.id}')
        
        return jsonify({
            'success': True,
            'message': 'Payment confirmed',
            'transaction_id': payment.transaction_id
        }), 200
    
    except Exception as e:
        logger.error(f'Error confirming payment: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


# ===== ADMIN ROUTES =====

@app.route('/api/admin/users')
@login_required
def get_users():
    """Get all users (admin only)"""
    if current_user.role != 'admin':
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        users = User.query.paginate(page=page, per_page=per_page)
        
        result = [
            {
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'full_name': u.full_name,
                'role': u.role,
                'created_at': u.created_at.isoformat()
            }
            for u in users.items
        ]
        
        return jsonify({
            'success': True,
            'users': result,
            'total': users.total,
            'pages': users.pages
        }), 200
    
    except Exception as e:
        logger.error(f'Error fetching users: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/admin/teachers', methods=['GET', 'POST'])
@login_required
def manage_teachers():
    """Manage teachers (admin only)"""
    if current_user.role != 'admin':
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    try:
        if request.method == 'POST':
            data = request.get_json()
            
            teacher = Teacher(
                name=data['name'],
                email=data['email'],
                department=data['department'],
                subject=data['subject']
            )
            
            db.session.add(teacher)
            db.session.commit()
            
            logger.info(f'New teacher added: {teacher.name}')
            
            return jsonify({
                'success': True,
                'message': 'Teacher added successfully',
                'teacher_id': teacher.id
            }), 201
        
        else:
            # GET all teachers
            teachers = Teacher.query.all()
            result = [
                {
                    'id': t.id,
                    'name': t.name,
                    'department': t.department,
                    'subject': t.subject,
                    'average_rating': t.get_average_rating(),
                    'total_ratings': t.get_total_ratings()
                }
                for t in teachers
            ]
            
            return jsonify({
                'success': True,
                'teachers': result
            }), 200
    
    except Exception as e:
        logger.error(f'Error managing teachers: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


@app.route('/api/admin/dashboard-stats')
@login_required
def admin_dashboard_stats():
    """Get dashboard statistics for admin panel"""
    if current_user.role != 'admin':
        return jsonify({'success': False, 'message': 'Admin access required'}), 403
    
    try:
        analytics = get_analytics_data()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_users': analytics['total_users'],
                'total_teachers': analytics['total_teachers'],
                'total_ratings': analytics['total_ratings'],
                'total_revenue': float(analytics['total_revenue']),
                'top_teachers': [
                    {
                        'name': t[0].name,
                        'average_rating': float(t[1] or 0),
                        'total_ratings': t[2] or 0
                    }
                    for t in analytics['top_teachers'][:5]
                ],
                'department_stats': [
                    {
                        'department': s.department,
                        'average_rating': float(s.average_rating),
                        'total_ratings': s.total_ratings,
                        'total_teachers': s.total_teachers
                    }
                    for s in analytics['department_stats']
                ]
            }
        }), 200
    
    except Exception as e:
        logger.error(f'Error fetching dashboard stats: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500


# ===== ERROR HANDLERS =====

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    logger.warning(f'404 Error: {request.path}')
    return jsonify({'success': False, 'message': 'Resource not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    logger.error(f'500 Error: {str(error)}')
    db.session.rollback()
    return jsonify({'success': False, 'message': 'Internal server error'}), 500


@app.errorhandler(403)
def forbidden(error):
    """Handle 403 errors"""
    logger.warning(f'403 Error: {request.path}')
    return jsonify({'success': False, 'message': 'Access denied'}), 403


# ===== CONTEXT PROCESSORS =====

@app.context_processor
def inject_config():
    """Inject config into templates"""
    return dict(
        stripe_public_key=STRIPE_PUBLIC_KEY,
        app_name='EduRate TN',
        app_version='2.0'
    )


# ===== INITIALIZATION =====

def init_db():
    """Initialize database"""
    with app.app_context():
        db.create_all()
        logger.info('Database initialized')
        
        # Create default admin user if not exists
        admin = User.query.filter_by(username='admin').first()
        if not admin:
            admin = User(
                username='admin',
                email='admin@edurattn.com',
                full_name='Administrator',
                role='admin'
            )
            admin.set_password('123')
            db.session.add(admin)
            db.session.commit()
            logger.info('Default admin user created')


if __name__ == '__main__':
    init_db()
    
    # Production settings
    if os.getenv('FLASK_ENV') == 'production':
        app.run(debug=False, host='0.0.0.0', port=5000)
    else:
        # Development settings
        app.run(debug=True, host='0.0.0.0', port=5000)
