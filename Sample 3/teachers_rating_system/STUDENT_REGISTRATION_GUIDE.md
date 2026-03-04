# Student Registration & Authentication System

## Overview
The Teacher Rating & Feedback System now includes a complete student registration and authentication system. Students can register with a username/password, log in securely using JWT tokens, and submit teacher ratings with their identity automatically captured.

---

## Features Implemented

### 1. **Student Registration** ✅
- Students can create accounts via the registration form in the login modal
- Passwords are securely hashed using Werkzeug's PBKDF2-SHA256 (scrypt variant)
- Usernames must be unique
- Registration data is persisted in `data/students.json`

### 2. **JWT Authentication** ✅
- Secure token-based authentication
- Tokens are valid for 4 hours
- Tokens include role and username in payload
- Client-side token storage in localStorage

### 3. **Automatic Student Identification** ✅
- When submitting ratings with a JWT token, the student name is automatically captured
- No need for manual student identification in the form
- Supports anonymous submissions (legacy)
- College and student information are now saved with each rating

### 4. **Secure Credential Validation** ✅
- Server-side password verification using hashed passwords
- No plaintext passwords stored
- Invalid credentials return 401 Unauthorized

---

## User Flows

### Student Registration
1. Open the login modal (click "Login" button)
2. Click "Register here" link to switch to registration form
3. Enter desired username and password
4. Click "Register" button
5. See success message and return to login form
6. Log in with registered credentials

### Student Login
1. Open the login modal
2. Select "Student (demo)" from Role dropdown
3. Enter username and password
4. Click "Sign In" button
5. Receive JWT token and redirect to admin dashboard

### Submit Rating with Student Identity
1. Log in as a student
2. Open the rate teacher form
3. Fill in course details (college, year, department, semester, teacher, subject)
4. Provide rating and feedback
5. Click "Submit" button
6. System automatically captures student name from JWT token
7. Rating is saved with student information

---

## API Endpoints

### POST `/api/register`
Register a new student account

**Request:**
```json
{
  "username": "john_doe",
  "password": "secure_password123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Registration successful"
}
```

**Response (400 Bad Request - if username exists):**
```json
{
  "success": false,
  "message": "Username already exists"
}
```

### POST `/api/login` with Student Role
Authenticate a student and receive JWT token

**Request:**
```json
{
  "role": "student",
  "username": "john_doe",
  "password": "secure_password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (401 Unauthorized - invalid credentials):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### POST `/api/submit-rating` with JWT Token
Submit a teacher rating with automatic student identification

**Request Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request Body:**
```json
{
  "department": "Computer Science",
  "teacher": "Dr. Smith",
  "subject": "Data Structures",
  "rating": 5,
  "feedback": "Excellent teaching methodology",
  "college": "State College",
  "year": "2024",
  "semester": "1"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Rating submitted successfully"
}
```

**Note:** The `student` field in the rating is automatically populated from the JWT token's username claim. If a token is not provided, the student field will be empty.

---

## Data Storage

### Student Accounts (`data/students.json`)
```json
[
  {
    "username": "john_doe",
    "password_hash": "scrypt:32768:8:1$...",
    "created_at": "2026-02-17 12:57:45"
  }
]
```

### Ratings (`data/ratings.txt`)
```
----------------------------------
Date: 2026-02-17 13:00:39
Department: Electronics
Teacher: Dr. Johnson
Subject: Digital Electronics
Rating: 4
Feedback: Good course
College: Tech College
Student: bob
----------------------------------
```

---

## Security Considerations

### ✅ Implemented
- Password hashing using Werkzeug's generate_password_hash
- JWT tokens with expiration (4 hours)
- Bearer token validation on protected endpoints
- Unique username enforcement

### 🔒 Production Recommendations
1. **Use HTTPS** - All communications should be encrypted
2. **Increase Token Expiry** - Consider shorter expiry for sensitive operations
3. **Database Integration** - Replace JSON files with a proper database
4. **Rate Limiting** - Prevent brute force attacks on registration/login
5. **Email Verification** - Validate student email addresses
6. **CSRF Protection** - Add CSRF tokens to forms
7. **Input Validation** - Additional server-side validation for usernames/emails
8. **Logging** - Track authentication attempts and failures

---

## Testing

### Test Credentials
```
Super Admin:    principal / admin123
Student 1:      alice / alice123
Student 2:      bob / bob123
```

### Manual Testing Steps

1. **Test Registration:**
   ```bash
   curl -X POST http://localhost:5000/api/register \
     -H "Content-Type: application/json" \
     -d '{"username":"test_user","password":"test123"}'
   ```

2. **Test Student Login:**
   ```bash
   curl -X POST http://localhost:5000/api/login \
     -H "Content-Type: application/json" \
     -d '{"role":"student","username":"test_user","password":"test123"}'
   ```

3. **Test Rating Submission with Token:**
   ```bash
   curl -X POST http://localhost:5000/api/submit-rating \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     -d '{
       "department":"Computer Science",
       "teacher":"Dr. Smith",
       "subject":"Data Structures",
       "rating":5,
       "feedback":"Great!",
       "college":"State College"
     }'
   ```

---

## Frontend Components

### Registration Form
- Location: `templates/index.html` (adminLoginModal)
- Fields: Username, Password
- Password toggle for visibility
- Error message display
- Toggle link to login form

### Login Form (Updated)
- Added registration toggle link
- Updated helper text
- Password toggle button with event handling
- College dropdown for college admin role

### JavaScript Functions
- `handleRegister()` - Process registration form submission
- `handleLogin()` - Process login form submission with email/password or JWT
- `showRegister()` - Toggle to registration form
- `showLogin()` - Toggle to login form
- `togglePassword()` - Show/hide password in input field
- `clearErrors()` - Clear error messages

---

## Migration from Anonymous to Authenticated

### Before
- Students submitted ratings anonymously
- No student identification possible
- Optional college selection

### After
- Students can register and log in
- Anonymous submission still supported (no token)
- Student name automatically captured via JWT
- College and student info stored with ratings
- Optional student login for identified feedback

---

## Troubleshooting

### Registration Fails with "Username already exists"
- Choose a different username
- Usernames are case-insensitive (stored as lowercase)

### Login Fails with "Invalid credentials"
- Verify username and password are correct
- ensure you're using the correct role (Student, not Super Admin)
- Password is case-sensitive

### Token Expires - Can't Submit Rating
- Log in again to get a new token
- Tokens last 4 hours
- Check browser console for token errors

### Student Name Not Captured in Rating
- Ensure you're logged in and the JWT token is included in the request
- Frontend automatically adds token from localStorage
- If using API directly, include `Authorization: Bearer <token>` header

---

## Future Enhancements

1. **Email Verification** - Confirm student email addresses
2. **Password Reset** - Allow students to recover forgotten passwords
3. **Profile Management** - Students can update their profiles/departments
4. **Rating History** - Students can view their submitted ratings
5. **Moderation** - Admins can review and flag inappropriate ratings
6. **Analytics** - Track registration and login patterns
7. **Role-Based Permissions** - Different access levels for different roles

---

## Configuration

### JWT Settings
- **Algorithm:** HS256
- **Expiry:** 4 hours
- **Secret Key:** Located in `app.py` (set to `'your_secret_key_here_change_in_production'`)

### Storage
- **Students File:** `data/students.json`
- **Ratings File:** `data/ratings.txt`

### Password Hashing
- **Method:** Werkzeug PBKDF2-SHA256 (scrypt variant)
- **Salt Rounds:** 32768
- **Hash Length:** 32 bytes

---

## Support

For issues or questions:
1. Check browser console for JavaScript errors
2. Review Flask server logs for backend errors
3. Verify `data/` directory exists with proper permissions
4. Ensure all required packages are installed (`requirements.txt`)

---

**Last Updated:** February 17, 2026  
**Version:** 2.0 - Student Registration & JWT Authentication
