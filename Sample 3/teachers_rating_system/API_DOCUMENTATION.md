# EduRate TN - API Documentation

## Base URL
- Development: `http://localhost:5000`
- Production: `https://api.edurattn.com`

---

## Authentication Endpoints

### Register Student
```
POST /api/register
Content-Type: application/json

{
  "username": "student_username",
  "password": "secure_password"
}

Response (201 Created):
{
  "success": true,
  "message": "Registration successful"
}

Response (400 Bad Request):
{
  "success": false,
  "message": "Username already exists" or "Username and password required"
}
```

### Login
```
POST /api/login
Content-Type: application/json

{
  "role": "superAdmin|collegeAdmin|student",
  "username": "<username>",
  "password": "<password>",
  "college": "<college_index>"  // required only for collegeAdmin role
}

Response (200 OK):
{
  "success": true,
  "token": "<JWT token>"
}

Response (401 Unauthorized):
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

## Teacher Rating Endpoints

### Submit Rating
```
POST /api/submit-rating
# Authorization header is optional – include `Bearer <token>` if the student or admin is logged in
Content-Type: application/json

{
  "department": "Computer Science",
  "subject": "Data Structures",
  "teacher": "Dr. Ramesh Kumar",
  "rating": 5,
  "feedback": "Excellent teaching methodology",
  "year": "2024",
  "semester": "1",
  "anonymous": false,
  "college": "(optional college name or index)",
  "student": "(optional, will be derived from token when provided)"
}

Response (201):
{
  "success": true,
  "message": "Rating submitted successfully"
}

Response (400):
{
  "success": false,
  "message": "Missing required fields"
}
```

### Get Top Teachers
```
GET /api/top-teachers?limit=10
Content-Type: application/json

Response (200):
{
  "success": true,
  "teachers": [
    {
      "id": 1,
      "name": "Dr. Ramesh Kumar",
      "department": "Computer Science",
      "subject": "Data Structures",
      "average_rating": 4.8,
      "total_ratings": 45
    }
  ]
}
```

### Get Department Statistics
```
GET /api/department-stats
Content-Type: application/json

Response (200):
{
  "success": true,
  "departments": [
    {
      "department": "Computer Science",
      "average_rating": 4.6,
      "total_ratings": 120,
      "total_teachers": 15
    }
  ]
}
```

---

## Payment Endpoints

### Create Payment
```
POST /api/payment/create
Authorization: Bearer <session_token>
Content-Type: application/json

{
  "amount": 500,
  "payment_method": "UPI"
}

Response (201):
{
  "success": true,
  "message": "Payment initiated",
  "payment_id": 123
}
```

### Confirm Payment
```
POST /api/payment/<payment_id>/confirm
Authorization: Bearer <session_token>
Content-Type: application/json

Response (200):
{
  "success": true,
  "message": "Payment confirmed",
  "transaction_id": "TXN-123-1234567890"
}
```

---

## Analytics Endpoints

### Get Analytics (Admin Only)
```
GET /api/analytics
Authorization: Bearer <admin_token>
Content-Type: application/json

Response (200):
{
  "success": true,
  "analytics": {
    "total_users": 1245,
    "total_teachers": 89,
    "total_ratings": 5678,
    "total_revenue": 25000
  }
}

Response (403):
{
  "success": false,
  "message": "Admin access required"
}
```

### Get Admin Dashboard Statistics
```
GET /api/admin/dashboard-stats
Authorization: Bearer <admin_token>
Content-Type: application/json

Response (200):
{
  "success": true,
  "stats": {
    "total_users": 1245,
    "total_teachers": 89,
    "total_ratings": 5678,
    "total_revenue": 25000,
    "top_teachers": [
      {
        "name": "Dr. Ramesh Kumar",
        "average_rating": 4.8,
        "total_ratings": 45
      }
    ],
    "department_stats": [
      {
        "department": "Computer Science",
        "average_rating": 4.6,
        "total_ratings": 120,
        "total_teachers": 15
      }
    ]
  }
}
```

---

## Admin Endpoints

### Get All Users (Admin Only)
```
GET /api/admin/users?page=1&per_page=20
Authorization: Bearer <admin_token>
Content-Type: application/json

Response (200):
{
  "success": true,
  "users": [
    {
      "id": 1,
      "username": "student123",
      "email": "student@college.edu",
      "full_name": "John Doe",
      "role": "student",
      "created_at": "2024-01-15T10:30:00"
    }
  ],
  "total": 1245,
  "pages": 63
}
```

### Get All Teachers (Admin Only)
```
GET /api/admin/teachers
Authorization: Bearer <admin_token>
Content-Type: application/json

Response (200):
{
  "success": true,
  "teachers": [
    {
      "id": 1,
      "name": "Dr. Ramesh Kumar",
      "department": "Computer Science",
      "subject": "Data Structures",
      "average_rating": 4.8,
      "total_ratings": 45
    }
  ]
}
```

### Add Teacher (Admin Only)
```
POST /api/admin/teachers
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Dr. Priya Singh",
  "email": "priya@college.edu",
  "department": "Electronics",
  "subject": "Digital Electronics"
}

Response (201):
{
  "success": true,
  "message": "Teacher added successfully",
  "teacher_id": 42
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Missing required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Admin access required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Authentication

Most endpoints require Bearer token authentication. Include in request headers:
```
Authorization: Bearer <session_token>
```
Tokens are JSON Web Tokens (JWT) issued by the `/api/login` endpoint and expire after 4 hours by default. The payload contains at least a `role` field and, for college administrators, a `college` index.

Admin endpoints require admin role. Regular users cannot access admin endpoints.

### Login Endpoint
`POST /api/login`

- **Request Body:**
  ```json
  {
    "role": "superAdmin|collegeAdmin|student",
    "username": "<username>",
    "password": "<password>",
    "college": "<college_index>"  // required for collegeAdmin
  }
  ```

- **Response:**
  ```json
  { "success": true, "token": "<jwt>" }
  ```
  or 401/400 on failure.

JWTs are used for subsequent API calls and are stored client‑side (e.g. in `localStorage.authToken`).

### Colleges Management
`GET /api/colleges` – returns list of colleges (admin only) with administrator usernames (passwords omitted). The returned college objects are hierarchical and may include:

```json
{
  "name": "Konam Polytechnic College",
  "type": "Polytechnic",
  "address": "...",
  "email": "...",
  "logo": "...",
  "theme_color": "#1e40af",
  "departments": [
    {
      "name": "Mechanical Engineering",
      "degree_type": "Diploma",
      "duration_years": 3,
      "years": [
        {
          "year": 1,
          "semesters": [
            {
              "sem": 1,
              "subjects": [
                { "code": "ME1101", "name": "Engineering Mathematics", "teachers": [{ "name": "Mr. S. Prakash", "qualification": "M.E", "experience_years": 8, "staff_id": "ME002" }] }
              ]
            }
          ]
        }
      ]
    }
  ],
  "admins": [ { "username": "kpc_admin", "name": "Dr. R. Sampathkumar", "role": "Principal" } ]
}
```

Fields are optional but follow this nesting: college → departments → years → semesters → subjects → teachers (each teacher may include qualification, experience and staff ID).

`POST /api/colleges` – add a new college. Body should include the complete college object (name, address, departments, admins, etc.). Any `password` field in `admins` will be hashed server‑side; you may supply plain text for seeding or tests.

`PUT /api/colleges` – replace entire college list (suitable for batch updates). Submit a JSON payload with `colleges: [...]`.

Responses follow the standard `{ success: true }` pattern and return `collegeIndex` on creation.

---

---

## Rate Limiting

- Public endpoints: 100 requests per hour per IP
- Authenticated endpoints: 1000 requests per hour per user
- Admin endpoints: 500 requests per hour per user

---

## Data Formats

### Rating Scale
- 1: Poor
- 2: Below Average
- 3: Average
- 4: Good
- 5: Excellent

### Departments
- Computer Science
- Electronics Engineering
- Mechanical Engineering
- Civil Engineering
- Information Technology
- Electrical Engineering

### User Roles
- student: Regular student (default)
- teacher: Teacher account (view only)
- admin: Administrator (full access)

---

## Best Practices

1. **Always use HTTPS** in production
2. **Validate input** on client side before submitting
3. **Handle errors** gracefully with proper error messages
4. **Use pagination** for large datasets (limit 50 items)
5. **Cache responses** when appropriate (TTL: 5 minutes)
6. **Rate limit** your requests to avoid being blocked
7. **Include user-agent** header in requests
8. **Use meaningful error messages** for debugging

---

## Webhooks (Coming Soon)

- `payment.completed`: Triggered when payment is confirmed
- `rating.submitted`: Triggered when rating is submitted
- `user.registered`: Triggered when user registers

---

## SDKs & Libraries

### JavaScript
```javascript
const response = await fetch('/api/submit-rating', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    teacher_id: 1,
    rating: 5,
    feedback: 'Great teacher!'
  })
});
const data = await response.json();
```

### Python
```python
import requests

response = requests.post(
  'http://localhost:5000/api/submit-rating',
  json={
    'teacher_id': 1,
    'rating': 5,
    'feedback': 'Great teacher!'
  }
)
print(response.json())
```

### cURL
```bash
curl -X POST http://localhost:5000/api/submit-rating \
  -H "Content-Type: application/json" \
  -d '{
    "teacher_id": 1,
    "rating": 5,
    "feedback": "Great teacher!"
  }'
```

---

## Version History

### v2.0 (Current)
- Added database integration (SQLAlchemy)
- Implemented user authentication
- Added payment system
- Enhanced analytics
- Comprehensive API endpoints
- Email notifications
- Security hardening

### v1.0
- Initial frontend release
- Text file storage
- Basic rating system

---

## Support

For issues, questions, or suggestions:
- Email: support@edurattn.com
- GitHub: https://github.com/yourusername/edurattn
- Phone: +91-XXXX-XXXXXX
