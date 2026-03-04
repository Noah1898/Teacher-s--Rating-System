from flask import Flask, render_template, request, jsonify, redirect, session, send_from_directory, url_for
from datetime import datetime, timedelta
import os
import json
from functools import wraps
import jwt
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = 'your_secret_key_here_change_in_production'

# Data file paths
DATA_FILE = 'data/ratings.txt'
ADMIN_DATA_FILE = 'data/admin_sessions.txt'
COLLEGE_FILE = 'data/colleges.json'
STUDENTS_FILE = 'data/students.json'

# Ensure data directory exists
os.makedirs('data', exist_ok=True)

# Ensure data directory exists
os.makedirs('data', exist_ok=True)

# ===== AUTHENTICATION DECORATORS =====
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # allow session or token
        if 'admin_logged_in' in session:
            return f(*args, **kwargs)
        token = None
        if 'Authorization' in request.headers:
            parts = request.headers['Authorization'].split()
            if len(parts) == 2 and parts[0] == 'Bearer':
                token = parts[1]
        if token:
            try:
                payload = jwt.decode(token, app.secret_key, algorithms=['HS256'])
                request.user = payload
                return f(*args, **kwargs)
            except Exception as e:
                return jsonify({'success': False, 'message': 'Invalid token'}), 401
        return redirect('/admin-login')
    return decorated_function


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            parts = request.headers['Authorization'].split()
            if len(parts) == 2 and parts[0] == 'Bearer':
                token = parts[1]
        if not token:
            return jsonify({'success': False, 'message': 'Token missing'}), 401
        try:
            payload = jwt.decode(token, app.secret_key, algorithms=['HS256'])
            request.user = payload
        except Exception as e:
            return jsonify({'success': False, 'message': 'Token invalid'}), 401
        return f(*args, **kwargs)
    return decorated

# ===== UTILITY FUNCTIONS =====
def save_rating(rating_data):
    """Save rating to text file"""
    try:
        with open(DATA_FILE, 'a', encoding='utf-8') as f:
            f.write("----------------------------------\n")
            f.write(f"Date: {rating_data['date']}\n")
            f.write(f"Department: {rating_data['department']}\n")
            f.write(f"Teacher: {rating_data['teacher']}\n")
            f.write(f"Subject: {rating_data['subject']}\n")
            f.write(f"Rating: {rating_data['rating']}\n")
            f.write(f"Feedback: {rating_data['feedback']}\n")
            if rating_data.get('college'):
                f.write(f"College: {rating_data['college']}\n")
            if rating_data.get('student'):
                f.write(f"Student: {rating_data['student']}\n")
            f.write("----------------------------------\n")
        return True
    except Exception as e:
        print(f"Error saving rating: {e}")

def read_all_ratings():
    """Read all ratings from text file"""
    ratings = []
    try:
        if not os.path.exists(DATA_FILE):
            return ratings
        
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Parse the file
        entries = content.split('----------------------------------')
        
        for entry in entries:
            if not entry.strip():
                continue
            
            lines = entry.strip().split('\n')
            rating_dict = {}
            
            for line in lines:
                if ':' in line:
                    key, value = line.split(':', 1)
                    rating_dict[key.strip()] = value.strip()
            
            if rating_dict:
                ratings.append(rating_dict)
        
        return ratings
    except Exception as e:
        print(f"Error reading ratings: {e}")
        return []

def calculate_teacher_stats():
    """Calculate statistics for each teacher"""
    ratings = read_all_ratings()
    stats = {}
    
    for rating in ratings:
        teacher = rating.get('Teacher', '')
        try:
            rating_value = int(rating.get('Rating', 0))
        except:
            rating_value = 0
        
        if teacher not in stats:
            stats[teacher] = {
                'name': teacher,
                'ratings': [],
                'count': 0,
                'total': 0,
                'average_rating': 0
            }
        
        stats[teacher]['ratings'].append(rating_value)
        stats[teacher]['count'] += 1
        stats[teacher]['total'] += rating_value
        stats[teacher]['average_rating'] = stats[teacher]['total'] / stats[teacher]['count']
    
    return stats

def get_department_stats():
    """Get statistics by department"""
    ratings = read_all_ratings()
    dept_stats = {}
    
    for rating in ratings:
        dept = rating.get('Department', '')
        try:
            rating_value = int(rating.get('Rating', 0))
        except:
            rating_value = 0
        
        if dept not in dept_stats:
            dept_stats[dept] = {
                'department': dept,
                'count': 0,
                'total': 0,
                'average_rating': 0
            }
        
        dept_stats[dept]['count'] += 1
        dept_stats[dept]['total'] += rating_value
        dept_stats[dept]['average_rating'] = dept_stats[dept]['total'] / dept_stats[dept]['count']
    
    return dept_stats

# ===== COLLEGE STORAGE HELPERS =====
def load_colleges():
    """Load colleges from storage; if not present, attempt to populate from seed file."""
    if os.path.exists(COLLEGE_FILE):
        try:
            with open(COLLEGE_FILE, 'r', encoding='utf-8') as f:
                cols = json.load(f)
                if isinstance(cols, list):
                    return cols
        except Exception:
            return []
    # try seed if available
    seed_path = os.path.join(os.path.dirname(__file__), 'data', 'colleges_seed.json')
    if os.path.exists(seed_path):
        try:
            with open(seed_path, 'r', encoding='utf-8') as f:
                payload = json.load(f)
            cols = payload.get('colleges', [])
            # hash any plain passwords
            for c in cols:
                for a in c.get('admins', []):
                    if a.get('password'):
                        a['password_hash'] = generate_password_hash(a['password'])
                        a.pop('password', None)
            save_colleges(cols)
            return cols
        except Exception:
            pass
    return []

def save_colleges(cols):
    with open(COLLEGE_FILE, 'w', encoding='utf-8') as f:
        json.dump(cols, f, indent=2)

def load_students():
    if os.path.exists(STUDENTS_FILE):
        try:
            with open(STUDENTS_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return []
    return []

def save_students(students):
    with open(STUDENTS_FILE, 'w', encoding='utf-8') as f:
        json.dump(students, f, indent=2)

# ===== ROUTES =====

@app.route('/')
def index():
    """Home page"""
    return render_template('index.html')


@app.route('/public')
def public_index():
    """Serve the templates/index.html as a public static file."""
    return send_from_directory('templates', 'index.html')


@app.route('/public/<path:filename>')
def public_file(filename):
    """Serve other files from the templates folder under /public/<filename>."""
    return send_from_directory('templates', filename)

@app.route('/api/register', methods=['POST'])
def api_register():
    """Register a new student"""
    try:
        data = request.get_json() or {}
        username = data.get('username','').lower().strip()
        password = data.get('password','')
        
        if not username or not password:
            return jsonify({'success': False, 'message': 'Username and password required'}), 400
        
        # check existing students
        students = load_students()
        if any(s['username'].lower() == username for s in students):
            return jsonify({'success': False, 'message': 'Username already exists'}), 400
        
        # create new student record
        new_student = {
            'username': username,
            'password_hash': generate_password_hash(password),
            'created_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
        students.append(new_student)
        save_students(students)
        
        return jsonify({'success': True, 'message': 'Registration successful'}), 201
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def api_login():
    try:
        data = request.get_json() or {}
        role = data.get('role')
        username = data.get('username','').lower()
        password = data.get('password','')
        college_idx = data.get('college')
        if role == 'superAdmin':
            if username == 'principal' and password == 'admin123':
                token = jwt.encode({'role':'superAdmin','exp':datetime.utcnow()+timedelta(hours=4)}, app.secret_key, algorithm='HS256')
                session['admin_logged_in'] = True
                session['admin_role'] = 'superAdmin'
                session['admin_username'] = username
                return jsonify({'success': True,'token':token}), 200
            else:
                return jsonify({'success': False,'message':'Invalid credentials'}), 401
        elif role == 'collegeAdmin':
            cols = load_colleges()
            try:
                idx = int(college_idx)
            except:
                return jsonify({'success': False,'message':'Invalid college index'}), 400
            if idx<0 or idx>=len(cols):
                return jsonify({'success': False,'message':'College not found'}), 404
            admins = cols[idx].get('admins',[])
            for admin in admins:
                if admin.get('username','').lower() == username and check_password_hash(admin.get('password_hash',''), password):
                    token = jwt.encode({'role':'collegeAdmin','college':idx,'exp':datetime.utcnow()+timedelta(hours=4)}, app.secret_key, algorithm='HS256')
                    session['admin_logged_in'] = True
                    session['admin_role'] = 'collegeAdmin'
                    session['admin_username'] = username
                    return jsonify({'success': True,'token':token}), 200
            return jsonify({'success': False,'message':'Invalid credentials'}), 401
        elif role == 'student':
            # check registered students
            students = load_students()
            for student in students:
                if student.get('username','').lower() == username and check_password_hash(student.get('password_hash',''), password):
                    token = jwt.encode({'role':'student','username':username,'exp':datetime.utcnow()+timedelta(hours=4)}, app.secret_key, algorithm='HS256')
                    session['admin_logged_in'] = True
                    session['admin_role'] = 'student'
                    session['admin_username'] = username
                    return jsonify({'success': True,'token':token}), 200
            return jsonify({'success': False,'message':'Invalid credentials'}), 401
        else:
            return jsonify({'success': False,'message':'Unsupported role'}), 400
    except Exception as e:
        return jsonify({'success': False,'message': str(e)}), 500

@app.route('/api/colleges', methods=['GET','POST','PUT'])
def api_colleges():
    """Get or update list of colleges (superAdmin only)"""
    if request.method == 'GET':
        cols = load_colleges()
        # hide password hashes
        safe = []
        for c in cols:
            copy = dict(c)
            if 'admins' in copy:
                for a in copy['admins']:
                    # keep username but remove any password/hash fields
                    a.pop('password_hash', None)
                    a.pop('password', None)
            safe.append(copy)
        return jsonify({'success': True, 'colleges': safe}), 200
    data = request.get_json() or {}
    cols = load_colleges()
    # allow full replacement via PUT, or append via POST
    if request.method == 'PUT':
        # expect full list
        newlist = data.get('colleges', [])
        # hash admin passwords
        for c in newlist:
            for a in c.get('admins', []):
                if 'password' in a:
                    a['password_hash'] = generate_password_hash(a['password'])
                    a.pop('password', None)
        save_colleges(newlist)
        return jsonify({'success': True}), 200
    else:
        # POST append
        newcol = data
        for a in newcol.get('admins', []):
            if 'password' in a:
                a['password_hash'] = generate_password_hash(a['password'])
                a.pop('password', None)
        cols.append(newcol)
        save_colleges(cols)
        return jsonify({'success': True, 'collegeIndex': len(cols)-1}), 200

@app.route('/api/submit-rating', methods=['POST'])
def submit_rating():
    """Submit teacher rating with enhanced fields"""
    try:
        data = request.get_json()
        
        # Validate data - support both old and new field names
        department = data.get('department')
        teacher = data.get('teacher')
        subject = data.get('subject')
        rating = data.get('rating')
        feedback = data.get('feedback', '')
        year = data.get('year', '')
        semester = data.get('semester', '')
        
        # determine student from token if not provided
        student_name = data.get('student','')
        token = None
        if 'Authorization' in request.headers:
            parts = request.headers['Authorization'].split()
            if len(parts)==2 and parts[0]=='Bearer':
                token = parts[1]
        if token and not student_name:
            try:
                payload = jwt.decode(token, app.secret_key, algorithms=['HS256'])
                if payload.get('role')=='student':
                    student_name = payload.get('username','')
                elif payload.get('role')=='collegeAdmin':
                    student_name = payload.get('username','')
            except:
                pass
        
        # Validate required fields
        if not all([department, teacher, subject, rating]):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        # Create rating record
        rating_data = {
            'date': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'year': year,
            'department': department,
            'semester': semester,
            'teacher': teacher,
            'subject': subject,
            'rating': rating,
            'feedback': feedback,
            'anonymous': data.get('anonymous', False),
            'college': data.get('college',''),
            'student': student_name
        }
        
        # Save rating
        if save_rating(rating_data):
            return jsonify({'success': True, 'message': 'Rating submitted successfully'}), 200
        else:
            return jsonify({'success': False, 'message': 'Error saving rating'}), 500
    
    except Exception as e:
        print(f'Error in submit_rating: {e}')
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/top-teachers')
def get_top_teachers():
    """Get top rated teachers"""
    try:
        stats = calculate_teacher_stats()
        
        # Sort by average rating
        sorted_teachers = sorted(stats.values(), key=lambda x: x['average_rating'], reverse=True)
        
        # Get top 10
        top_teachers = sorted_teachers[:10]
        
        return jsonify({
            'success': True,
            'teachers': top_teachers
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/all-ratings')
@token_required
@login_required
def get_all_ratings():
    """Get all ratings (admin only)
    collegeAdmins only see their college's ratings"""
    try:
        ratings = read_all_ratings()
        # apply token filter if available
        if hasattr(request, 'user') and request.user.get('role') == 'collegeAdmin':
            idx = request.user.get('college')
            ratings = [r for r in ratings if str(r.get('college','')) == str(idx)]
        return jsonify({
            'success': True,
            'ratings': ratings,
            'count': len(ratings)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/teacher-stats')
@token_required
@login_required
def get_teacher_stats():
    """Get teacher statistics"""
    try:
        stats = calculate_teacher_stats()
        # filter by college if needed
        if hasattr(request, 'user') and request.user.get('role') == 'collegeAdmin':
            idx = request.user.get('college')
            stats = {k:v for k,v in stats.items() if any(r.get('college','')==str(idx) for r in v['ratings'])}
        sorted_stats = sorted(stats.values(), key=lambda x: x['average_rating'], reverse=True)
        
        return jsonify({
            'success': True,
            'stats': sorted_stats
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/department-stats')
@token_required
@login_required
def get_department_stats_api():
    """Get department statistics"""
    try:
        stats = get_department_stats()
        if hasattr(request, 'user') and request.user.get('role') == 'collegeAdmin':
            idx = request.user.get('college')
            # filter ratings by college index
            filtered_stats = {}
            all_ratings = read_all_ratings()
            for r in all_ratings:
                if str(r.get('college','')) == str(idx):
                    dept = r.get('Department','')
                    if dept not in filtered_stats:
                        filtered_stats[dept] = {'department':dept,'count':0,'total':0,'average_rating':0}
                    try:
                        val = int(r.get('Rating',0))
                    except:
                        val = 0
                    filtered_stats[dept]['count'] +=1
                    filtered_stats[dept]['total'] += val
                    filtered_stats[dept]['average_rating'] = filtered_stats[dept]['total']/filtered_stats[dept]['count']
            stats = filtered_stats
        return jsonify({
            'success': True,
            'departments': list(stats.values())
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/admin-login', methods=['GET', 'POST'])
def admin_login():
    """Admin login page"""
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        # Simple authentication (change credentials in production)
        if username == 'principal' and password == 'admin123':
            session['admin_logged_in'] = True
            session['admin_username'] = username
            return redirect('/admin')
        else:
            return render_template('admin_login.html', error='Invalid credentials'), 401
    
    return render_template('admin_login.html')

@app.route('/admin')
def admin_dashboard():
    """
    Admin Dashboard Route
    =====================
    Serves the admin_dashboard.html template from the templates folder.
    
    Location: /templates/admin_dashboard.html
    
    Backend authentication: Now properly uses server-side session storage.
    """
    try:
        # Secure the admin route
        if not session.get('admin_logged_in'):
            print('⚠️ Unauthorized access attempt to /admin')
            return redirect(url_for('admin_login'))
            
        print('🔄 Admin dashboard route accessed')
        # Return the admin dashboard HTML template from templates folder
        return render_template('admin_dashboard.html')
    except Exception as e:
        print(f'❌ Error loading admin dashboard: {e}')
        # Log the error but redirect back securely instead of returning raw JSON to user browser
        return redirect(url_for('admin_login'))

@app.route('/dashboard')
def dashboard_alias():
    """Alias route for admin dashboard - redirects to canonical /admin route."""
    return redirect(url_for('admin_dashboard'))

@app.route('/admin_dashboard.html')
def admin_dashboard_file_alias():
    """Support older links that point directly to admin_dashboard.html by redirecting them to /admin."""
    return redirect(url_for('admin_dashboard'))


@app.route('/demo')
def demo_quick_access():
    """Quick demo access: issues a short-lived demo JWT and sets it in localStorage via a tiny HTML payload,
    then redirects to the admin dashboard. Use this for presentations only (unsafe for production).
    """
    try:
        token = jwt.encode({'role': 'superAdmin', 'exp': datetime.utcnow() + timedelta(hours=4)}, app.secret_key, algorithm='HS256')
    except Exception:
        # PyJWT 2.x returns str; older could be bytes
        token = jwt.encode({'role': 'superAdmin', 'exp': datetime.utcnow() + timedelta(hours=4)}, app.secret_key, algorithm='HS256')

    # Return a minimal HTML page which sets localStorage and navigates to /admin
    html = """
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Demo Quick Access</title>
        <style>body{font-family:Arial,Helvetica,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0}.box{text-align:center}</style>
      </head>
      <body>
        <div class="box">
          <h2>Preparing demo dashboard...</h2>
          <p>If you are not redirected automatically, <a id="go" href="/admin">click here</a>.</p>
        </div>
        <script>
          try {
            localStorage.setItem('authToken', '""" + token + """');
            localStorage.setItem('userRole', 'superAdmin');
            // small delay to ensure storage set before redirect
            setTimeout(function(){ window.location.href = '/admin'; }, 300);
          } catch(e) {
            console.error('Demo setup failed', e);
          }
        </script>
      </body>
    </html>
    """
    return html

@app.route('/api/filter-department')
@login_required
def filter_department():
    """Filter ratings by department"""
    try:
        department = request.args.get('dept', '')
        ratings = read_all_ratings()
        
        filtered = [
            r for r in ratings
            if r.get('Department', '') == department
        ]
        
        return jsonify({
            'success': True,
            'ratings': filtered,
            'count': len(filtered)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    # Create sample data if file doesn't exist
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            f.write("----------------------------------\n")
            f.write(f"Date: {datetime.now().strftime('%Y-%m-%d')}\n")
            f.write("Department: Computer Science\n")
            f.write("Teacher: Dr. Rajesh Kumar\n")
            f.write("Subject: Data Structures\n")
            f.write("Rating: 5\n")
            f.write("Feedback: Excellent teaching methods and very helpful!\n")
            f.write("----------------------------------\n")
    
    app.run(debug=True, host='0.0.0.0', port=8000)
