"""
Test suite for EduRate TN application
Run with: pytest tests/ -v
"""

import pytest
import json
from datetime import datetime
from app_v2 import app, db, User, Teacher, Rating, Payment, DepartmentStatistics

@pytest.fixture
def client():
    """Create a test client"""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.app_context():
        db.create_all()
        yield app.test_client()
        db.session.remove()
        db.drop_all()

@pytest.fixture
def create_test_user(client):
    """Create a test user"""
    with app.app_context():
        user = User(
            username='testuser',
            email='test@example.com',
            full_name='Test User',
            role='student'
        )
        user.set_password('testpass123')
        db.session.add(user)
        db.session.commit()
        return user

@pytest.fixture
def create_test_teacher(client):
    """Create a test teacher"""
    with app.app_context():
        teacher = Teacher(
            name='Dr. Test Teacher',
            email='teacher@example.com',
            department='Computer Science',
            subject='Data Structures',
            experience_years=5
        )
        db.session.add(teacher)
        db.session.commit()
        return teacher

@pytest.fixture
def create_admin_user(client):
    """Create an admin user"""
    with app.app_context():
        admin = User(
            username='admin',
            email='admin@example.com',
            full_name='Admin User',
            role='admin'
        )
        admin.set_password('adminpass123')
        db.session.add(admin)
        db.session.commit()
        return admin


# ===== AUTHENTICATION TESTS =====

class TestAuthentication:
    """Test authentication functionality"""
    
    def test_register_success(self, client):
        """Test successful user registration"""
        response = client.post('/register', 
            json={
                'username': 'newuser',
                'email': 'newuser@example.com',
                'password': 'securepass123',
                'full_name': 'New User',
                'department': 'Computer Science'
            }
        )
        assert response.status_code == 201
        assert response.json['success'] == True
    
    def test_register_duplicate_username(self, client, create_test_user):
        """Test registration with duplicate username"""
        response = client.post('/register',
            json={
                'username': 'testuser',
                'email': 'another@example.com',
                'password': 'pass123'
            }
        )
        assert response.status_code == 400
        assert 'already exists' in response.json['message']
    
    def test_register_missing_fields(self, client):
        """Test registration with missing fields"""
        response = client.post('/register',
            json={
                'username': 'newuser'
                # Missing email and password
            }
        )
        assert response.status_code == 400
        assert 'Missing required fields' in response.json['message']
    
    def test_login_success(self, client, create_test_user):
        """Test successful login"""
        response = client.post('/login',
            json={
                'username': 'testuser',
                'password': 'testpass123'
            }
        )
        assert response.status_code == 200
        assert response.json['success'] == True
    
    def test_login_invalid_credentials(self, client, create_test_user):
        """Test login with invalid credentials"""
        response = client.post('/login',
            json={
                'username': 'testuser',
                'password': 'wrongpassword'
            }
        )
        assert response.status_code == 401
        assert response.json['success'] == False
    
    def test_logout(self, client, create_test_user):
        """Test logout functionality"""
        # First login
        client.post('/login',
            json={
                'username': 'testuser',
                'password': 'testpass123'
            }
        )
        # Then logout
        response = client.get('/logout')
        assert response.status_code in [302, 200]


# ===== RATING API TESTS =====

class TestRatingAPI:
    """Test rating submission and retrieval"""
    
    def test_submit_rating_authenticated(self, client, create_test_user, create_test_teacher):
        """Test rating submission for authenticated user"""
        client.post('/login',
            json={
                'username': 'testuser',
                'password': 'testpass123'
            }
        )
        
        response = client.post('/api/submit-rating',
            json={
                'teacher_id': create_test_teacher.id,
                'rating': 5,
                'feedback': 'Excellent teacher!',
                'subject': 'Data Structures'
            }
        )
        assert response.status_code == 201
        assert response.json['success'] == True
    
    def test_submit_rating_unauthenticated(self, client, create_test_teacher):
        """Test rating submission without authentication"""
        response = client.post('/api/submit-rating',
            json={
                'teacher_id': create_test_teacher.id,
                'rating': 5,
                'feedback': 'Test'
            }
        )
        assert response.status_code == 302 or response.status_code == 401
    
    def test_get_top_teachers(self, client, create_test_teacher):
        """Test getting top rated teachers"""
        response = client.get('/api/top-teachers?limit=10')
        assert response.status_code == 200
        assert 'teachers' in response.json
        assert isinstance(response.json['teachers'], list)
    
    def test_get_department_stats(self, client):
        """Test getting department statistics"""
        response = client.get('/api/department-stats')
        assert response.status_code == 200
        assert 'departments' in response.json


# ===== PAYMENT API TESTS =====

class TestPaymentAPI:
    """Test payment functionality"""
    
    def test_create_payment(self, client, create_test_user):
        """Test payment creation"""
        client.post('/login',
            json={
                'username': 'testuser',
                'password': 'testpass123'
            }
        )
        
        response = client.post('/api/payment/create',
            json={
                'amount': 500,
                'payment_method': 'UPI'
            }
        )
        assert response.status_code == 201
        assert response.json['success'] == True
        assert 'payment_id' in response.json
    
    def test_confirm_payment(self, client, create_test_user):
        """Test payment confirmation"""
        client.post('/login',
            json={
                'username': 'testuser',
                'password': 'testpass123'
            }
        )
        
        # Create payment
        create_response = client.post('/api/payment/create',
            json={
                'amount': 500,
                'payment_method': 'UPI'
            }
        )
        payment_id = create_response.json['payment_id']
        
        # Confirm payment
        response = client.post(f'/api/payment/{payment_id}/confirm')
        assert response.status_code == 200
        assert response.json['success'] == True
        assert 'transaction_id' in response.json


# ===== ADMIN API TESTS =====

class TestAdminAPI:
    """Test admin functionality"""
    
    def test_get_users_admin(self, client, create_admin_user):
        """Test getting users list as admin"""
        client.post('/login',
            json={
                'username': 'admin',
                'password': 'adminpass123'
            }
        )
        
        response = client.get('/api/admin/users')
        assert response.status_code == 200
        assert 'users' in response.json
    
    def test_get_users_non_admin(self, client, create_test_user):
        """Test getting users list as non-admin"""
        client.post('/login',
            json={
                'username': 'testuser',
                'password': 'testpass123'
            }
        )
        
        response = client.get('/api/admin/users')
        assert response.status_code == 403
        assert response.json['success'] == False
    
    def test_get_teachers(self, client, create_admin_user, create_test_teacher):
        """Test getting teachers as admin"""
        client.post('/login',
            json={
                'username': 'admin',
                'password': 'adminpass123'
            }
        )
        
        response = client.get('/api/admin/teachers')
        assert response.status_code == 200
        assert 'teachers' in response.json
        assert isinstance(response.json['teachers'], list)
    
    def test_add_teacher(self, client, create_admin_user):
        """Test adding a new teacher"""
        client.post('/login',
            json={
                'username': 'admin',
                'password': 'adminpass123'
            }
        )
        
        response = client.post('/api/admin/teachers',
            json={
                'name': 'Dr. New Teacher',
                'email': 'newteacher@example.com',
                'department': 'Electronics',
                'subject': 'Digital Electronics'
            }
        )
        assert response.status_code == 201
        assert response.json['success'] == True


# ===== ERROR HANDLING TESTS =====

class TestErrorHandling:
    """Test error handling"""
    
    def test_404_not_found(self, client):
        """Test 404 error handling"""
        response = client.get('/nonexistent')
        assert response.status_code == 404
        assert 'not found' in response.json['message'].lower()
    
    def test_invalid_json(self, client):
        """Test invalid JSON handling"""
        response = client.post('/register',
            data='invalid json',
            content_type='application/json'
        )
        assert response.status_code in [400, 415]
    
    def test_missing_content_type(self, client):
        """Test missing content type"""
        response = client.post('/register',
            json={'username': 'test'}
        )
        # Should still work or give proper error
        assert response.status_code in [400, 415, 201]


# ===== DATABASE TESTS =====

class TestDatabase:
    """Test database operations"""
    
    def test_user_password_hashing(self, client, create_test_user):
        """Test that passwords are hashed"""
        with app.app_context():
            user = User.query.filter_by(username='testuser').first()
            assert user.password_hash != 'testpass123'
            assert user.check_password('testpass123') == True
            assert user.check_password('wrongpass') == False
    
    def test_teacher_average_rating(self, client, create_test_teacher, create_test_user):
        """Test teacher average rating calculation"""
        with app.app_context():
            teacher = Teacher.query.first()
            
            # Add ratings
            for rating_value in [5, 4, 3, 5]:
                rating = Rating(
                    user_id=create_test_user.id,
                    teacher_id=teacher.id,
                    rating=rating_value,
                    department='Computer Science'
                )
                db.session.add(rating)
            db.session.commit()
            
            avg = teacher.get_average_rating()
            assert avg == 4.25
    
    def test_unique_rating_constraint(self, client, create_test_user, create_test_teacher):
        """Test that users can rate same teacher only once per day"""
        with app.app_context():
            # First rating
            rating1 = Rating(
                user_id=create_test_user.id,
                teacher_id=create_test_teacher.id,
                rating=5,
                department='Computer Science'
            )
            db.session.add(rating1)
            db.session.commit()
            
            # Try to add duplicate (should fail due to unique constraint)
            rating2 = Rating(
                user_id=create_test_user.id,
                teacher_id=create_test_teacher.id,
                rating=4,
                department='Computer Science'
            )
            db.session.add(rating2)
            
            with pytest.raises(Exception):  # Should raise integrity error
                db.session.commit()


# ===== PERFORMANCE TESTS =====

class TestPerformance:
    """Test performance characteristics"""
    
    def test_get_top_teachers_performance(self, client, create_test_teacher):
        """Test that getting top teachers is performant"""
        import time
        
        start = time.time()
        response = client.get('/api/top-teachers?limit=100')
        end = time.time()
        
        assert response.status_code == 200
        assert (end - start) < 1.0  # Should complete in less than 1 second


# ===== INTEGRATION TESTS =====

class TestIntegration:
    """Integration tests for complete workflows"""
    
    def test_complete_rating_workflow(self, client):
        """Test complete workflow from registration to rating"""
        # Register
        reg_response = client.post('/register',
            json={
                'username': 'workflow_user',
                'email': 'workflow@example.com',
                'password': 'workflowpass123',
                'full_name': 'Workflow User',
                'department': 'Computer Science'
            }
        )
        assert reg_response.status_code == 201
        
        # Create teacher
        with app.app_context():
            teacher = Teacher(
                name='Workflow Teacher',
                email='workflow.teacher@example.com',
                department='Computer Science',
                subject='Algorithms'
            )
            db.session.add(teacher)
            db.session.commit()
            teacher_id = teacher.id
        
        # Login
        login_response = client.post('/login',
            json={
                'username': 'workflow_user',
                'password': 'workflowpass123'
            }
        )
        assert login_response.status_code == 200
        
        # Submit rating
        rating_response = client.post('/api/submit-rating',
            json={
                'teacher_id': teacher_id,
                'rating': 5,
                'feedback': 'Workflow test rating'
            }
        )
        assert rating_response.status_code == 201
    
    def test_complete_payment_workflow(self, client):
        """Test complete payment workflow"""
        # Register and login
        client.post('/register',
            json={
                'username': 'payment_user',
                'email': 'payment@example.com',
                'password': 'paymentpass123'
            }
        )
        
        client.post('/login',
            json={
                'username': 'payment_user',
                'password': 'paymentpass123'
            }
        )
        
        # Create payment
        create_response = client.post('/api/payment/create',
            json={
                'amount': 1000,
                'payment_method': 'CARD'
            }
        )
        assert create_response.status_code == 201
        payment_id = create_response.json['payment_id']
        
        # Confirm payment
        confirm_response = client.post(f'/api/payment/{payment_id}/confirm')
        assert confirm_response.status_code == 200
        
        # Verify in database
        with app.app_context():
            payment = Payment.query.get(payment_id)
            assert payment.status == 'completed'
            assert payment.transaction_id is not None


if __name__ == '__main__':
    pytest.main([__file__, '-v', '--tb=short'])
