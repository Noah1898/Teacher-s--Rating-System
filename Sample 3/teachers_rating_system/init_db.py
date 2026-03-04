"""
Database initialization and seed data script for EduRate TN
Run this script to initialize the database with sample data
"""

import os
import sys
from datetime import datetime, timedelta
import random

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app_v2 import app, db, User, Teacher, Rating, DepartmentStatistics

# Sample Tamil Nadu teacher names
TAMIL_TEACHER_NAMES = [
    "Dr. Ramesh Kumar", "Ms. Priya Singh", "Prof. Anand Raj", "Dr. Kavya Sharma",
    "Mr. Deepak Reddy", "Ms. Neha Patel", "Prof. Vijay Kumar", "Dr. Lakshmi Iyer",
    "Mr. Arun Kumar", "Ms. Divya Menon", "Prof. Suresh Babu", "Dr. Anjali Gupta",
    "Mr. Venkat Reddy", "Ms. Padma Krishnan", "Prof. Sanjay Desai", "Dr. Pooja Saxena",
    "Mr. Arjun Singh", "Ms. Ritika Kapoor", "Prof. Rahul Verma", "Dr. Sneha Nair",
    "Mr. Karthik Iyer", "Ms. Nidhi Sharma", "Prof. Rohan Pillai", "Dr. Aishwarya Kumar",
    "Mr. Vikram Reddy", "Ms. Simran Malik", "Prof. Ashok Kumar", "Dr. Shreya Menon",
    "Mr. Naveen Patel", "Ms. Riya Singh", "Prof. Gaurav Sharma", "Dr. Neelam Gupta",
    "Mr. Jai Kumar", "Ms. Zara Khan", "Prof. Rajesh Reddy", "Dr. Priyanka Iyer",
    "Mr. Nitin Verma", "Ms. Sakshi Desai", "Prof. Santosh Kumar", "Dr. Vanshika Sharma",
]

DEPARTMENTS = [
    "Computer Science",
    "Electronics Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Information Technology",
    "Electrical Engineering",
]

SUBJECTS = {
    "Computer Science": ["Data Structures", "Database Systems", "Algorithms", "Web Development"],
    "Electronics Engineering": ["Digital Electronics", "Analog Circuits", "Signal Processing", "Microprocessors"],
    "Mechanical Engineering": ["Thermodynamics", "Mechanics", "Machine Design", "Fluid Dynamics"],
    "Civil Engineering": ["Structural Analysis", "Soil Mechanics", "Construction", "Water Resources"],
    "Information Technology": ["Networks", "Cybersecurity", "Cloud Computing", "Software Engineering"],
    "Electrical Engineering": ["Power Systems", "Control Systems", "Electromagnetic Fields", "Power Electronics"],
}

def create_tables():
    """Create all database tables"""
    print("Creating database tables...")
    with app.app_context():
        db.create_all()
        print("✓ Tables created successfully")

def seed_users():
    """Create sample users"""
    print("\nSeeding users...")
    with app.app_context():
        # Check if users already exist
        if User.query.first():
            print("✗ Users already exist, skipping...")
            return
        
        # Admin user
        admin = User(
            username='admin',
            email='admin@edurattn.com',
            full_name='Administrator',
            department='Administration',
            role='admin',
            email_verified=True
        )
        admin.set_password('123')
        db.session.add(admin)
        
        # Sample students
        departments_list = DEPARTMENTS
        for i in range(50):
            student = User(
                username=f'student{i+1}',
                email=f'student{i+1}@college.edu',
                full_name=f'Student {i+1}',
                department=random.choice(departments_list),
                role='student',
                email_verified=True
            )
            student.set_password('password123')
            db.session.add(student)
        
        # Sample teachers (user accounts)
        for i, name in enumerate(TAMIL_TEACHER_NAMES[:10]):
            teacher_user = User(
                username=f'teacher{i+1}',
                email=f'teacher{i+1}@college.edu',
                full_name=name,
                department=random.choice(departments_list),
                role='teacher',
                email_verified=True
            )
            teacher_user.set_password('teacherpass123')
            db.session.add(teacher_user)
        
        db.session.commit()
        print(f"✓ Created 1 admin, 50 students, 10 teacher accounts")

def seed_teachers():
    """Create teacher records"""
    print("\nSeeding teacher records...")
    with app.app_context():
        # Check if teachers already exist
        if Teacher.query.first():
            print("✗ Teachers already exist, skipping...")
            return
        
        for name in TAMIL_TEACHER_NAMES:
            department = random.choice(DEPARTMENTS)
            subject = random.choice(SUBJECTS[department])
            
            teacher = Teacher(
                name=name,
                email=f'{name.lower().replace(" ", ".")}@college.edu',
                department=department,
                subject=subject,
                experience_years=random.randint(3, 20),
                qualifications='M.Tech, PhD',
                phone=f'+91-{random.randint(7000000000, 9999999999)}',
                is_active=True
            )
            db.session.add(teacher)
        
        db.session.commit()
        print(f"✓ Created {len(TAMIL_TEACHER_NAMES)} teacher records")

def seed_ratings():
    """Create sample ratings"""
    print("\nSeeding ratings...")
    with app.app_context():
        # Check if ratings already exist
        if Rating.query.first():
            print("✗ Ratings already exist, skipping...")
            return
        
        users = User.query.filter(User.role == 'student').all()
        teachers = Teacher.query.all()
        
        if not users or not teachers:
            print("✗ Need users and teachers first")
            return
        
        rating_count = 0
        for user in users[:30]:  # Only use first 30 students
            # Each student rates 3-8 teachers
            teachers_to_rate = random.sample(teachers, random.randint(3, min(8, len(teachers))))
            
            for teacher in teachers_to_rate:
                rating = Rating(
                    user_id=user.id,
                    teacher_id=teacher.id,
                    rating=random.randint(3, 5),  # 3-5 star ratings
                    feedback=random.choice([
                        "Excellent teaching methodology",
                        "Very helpful and supportive",
                        "Could improve pace of lectures",
                        "Great subject knowledge",
                        "Very engaging classes",
                        "Clear explanations",
                        "Available for doubt sessions",
                        "Practical approach to teaching",
                    ]),
                    year='2024',
                    semester=random.choice(['1', '2']),
                    department=teacher.department,
                    subject=teacher.subject,
                    is_anonymous=random.choice([True, False]),
                    created_at=datetime.utcnow() - timedelta(days=random.randint(1, 90))
                )
                db.session.add(rating)
                rating_count += 1
        
        db.session.commit()
        print(f"✓ Created {rating_count} ratings")

def seed_colleges():
    """Create sample college entries with administrators.

    If `data/colleges_seed.json` exists it is loaded; otherwise a small placeholder
    list is written. Passwords in the seed file are hashed.
    """
    print("\nSeeding colleges...")
    cols = load_colleges()
    if cols:
        print("✗ Colleges already exist, skipping...")
        return

    seed_path = os.path.join(os.path.dirname(__file__), 'data', 'colleges_seed.json')
    target_path = os.path.join(os.path.dirname(__file__), 'data', 'colleges.json')
    sample = []
    if os.path.exists(seed_path):
        try:
            with open(seed_path, 'r', encoding='utf-8') as f:
                payload = json.load(f)
            sample = payload.get('colleges', [])
            # ensure admin passwords hashed
            for c in sample:
                for a in c.get('admins', []):
                    if a.get('password'):
                        a['password_hash'] = generate_password_hash(a['password'])
                        a.pop('password', None)
            with open(target_path, 'w', encoding='utf-8') as f:
                json.dump(sample, f, indent=2)
            print(f"✓ Seeded {len(sample)} colleges from {seed_path}")
        except Exception as exc:
            print("Failed to load seed file, falling back to defaults", exc)
    else:
        # fallback sample
        sample = [
            {
                'name': 'Chennai Engineering College',
                'address': '123 Anna Salai, Chennai',
                'logo': '',
                'departments': [],
                'admins': [
                    {'username':'admin1','password_hash':generate_password_hash('college123')}
                ]
            },
            {
                'name': 'Coimbatore Institute of Technology',
                'address': '456 Avinashi Road, Coimbatore',
                'logo': '',
                'departments': [],
                'admins': [
                    {'username':'admin2','password_hash':generate_password_hash('college123')}
                ]
            }
        ]
        with open(target_path, 'w', encoding='utf-8') as f:
            json.dump(sample, f, indent=2)
        print(f"✓ Seeded {len(sample)} placeholder colleges")

def seed_department_stats():
    """Create department statistics"""
    print("\nSeeding department statistics...")
    with app.app_context():
        # Clear existing stats
        DepartmentStatistics.query.delete()
        
        teachers = Teacher.query.all()
        departments_set = set(t.department for t in teachers)
        
        for department in departments_set:
            dept_teachers = Teacher.query.filter_by(department=department).all()
            dept_ratings = Rating.query.filter_by(department=department).all()
            
            avg_rating = 0
            if dept_ratings:
                avg_rating = sum(r.rating for r in dept_ratings) / len(dept_ratings)
            
            stats = DepartmentStatistics(
                department=department,
                average_rating=round(avg_rating, 2),
                total_ratings=len(dept_ratings),
                total_teachers=len(dept_teachers)
            )
            db.session.add(stats)
        
        db.session.commit()
        print(f"✓ Created statistics for {len(departments_set)} departments")

def clear_database():
    """Clear all data from database"""
    print("\nClearing database...")
    with app.app_context():
        db.drop_all()
        print("✓ Database cleared")

def main():
    """Run all seed functions"""
    print("=" * 60)
    print("EduRate TN - Database Initialization Script")
    print("=" * 60)
    
    # Create tables
    create_tables()
    
    # Seed data
    seed_users()
    seed_colleges()
    seed_teachers()
    seed_ratings()
    seed_department_stats()
    
    print("\n" + "=" * 60)
    print("Database initialization completed successfully!")
    print("=" * 60)
    print("\nAdmin Credentials:")
    print("  Username: admin")
    print("  Password: 123")
    print("\nStudent Credentials (example):")
    print("  Username: student1")
    print("  Password: password123")
    print("\nTeacher Credentials (example):")
    print("  Username: teacher1")
    print("  Password: teacherpass123")
    print("\n" + "=" * 60)

if __name__ == '__main__':
    main()
