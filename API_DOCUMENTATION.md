# 📡 SkillSwap API Documentation

Complete API reference for SkillSwap platform.

## Base URL

```
Development: http://localhost:8000/api
Production: https://api.yourdomain.com/api
```

## Authentication

SkillSwap uses JWT (JSON Web Tokens) for authentication.

### Get Access Token

**POST** `/auth/login/`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "skill_credits": 5.00,
    "rating": 4.75
  },
  "tokens": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}
```

### Use Access Token

Include in headers:

```
Authorization: Bearer <access_token>
```

### Refresh Token

**POST** `/auth/token/refresh/`

```json
{
  "refresh": "your-refresh-token"
}
```

---

## 👤 Authentication Endpoints

### Register

**POST** `/auth/register/`

```json
{
  "email": "newuser@example.com",
  "full_name": "Jane Smith",
  "password": "securepassword123",
  "password2": "securepassword123",
  "location": "New York",
  "timezone": "America/New_York"
}
```

### Get Profile

**GET** `/auth/profile/`

Headers: `Authorization: Bearer <token>`

### Update Profile

**PATCH** `/auth/profile/`

```json
{
  "full_name": "Jane Smith Updated",
  "bio": "Passionate developer and designer",
  "location": "San Francisco"
}
```

### Change Password

**POST** `/auth/change-password/`

```json
{
  "old_password": "oldpass123",
  "new_password": "newpass456",
  "new_password2": "newpass456"
}
```

### Logout

**POST** `/auth/logout/`

```json
{
  "refresh": "your-refresh-token"
}
```

---

## 🎯 Skills Endpoints

### Get Skill Categories

**GET** `/skills/categories/`

**Response:**

```json
[
  {
    "id": 1,
    "name": "Programming",
    "description": "Software development and coding",
    "icon": "code",
    "color": "#3b82f6",
    "skill_count": 150
  }
]
```

### Get My Skills

**GET** `/skills/my-skills/`

### Create Skill

**POST** `/skills/my-skills/`

```json
{
  "name": "Python Programming",
  "category": 1,
  "description": "Expert in Django and FastAPI",
  "level": "advanced",
  "can_teach": true,
  "want_to_learn": false,
  "portfolio_url": "https://github.com/username"
}
```

### Update Skill

**PATCH** `/skills/my-skills/{id}/`

### Delete Skill

**DELETE** `/skills/my-skills/{id}/`

### Search Skills

**GET** `/skills/search/?q=python&category=1&level=advanced&type=teach`

Query Parameters:
- `q`: Search query
- `category`: Category ID
- `level`: beginner|intermediate|advanced|expert
- `type`: teach|learn
- `exclude_mine`: true|false

### Get Teachable Skills

**GET** `/skills/teachable/`

### Get Learning Skills

**GET** `/skills/learning/`

### Endorse Skill

**POST** `/skills/{skill_id}/endorsements/`

```json
{
  "comment": "Great teacher! Very patient and knowledgeable."
}
```

### Add Portfolio Item

**POST** `/skills/{skill_id}/portfolio/`

```json
{
  "title": "E-commerce Platform",
  "description": "Built with Django and React",
  "item_type": "project",
  "url": "https://github.com/user/project",
  "tags": ["django", "react", "postgresql"]
}
```

### Evaluate Skill (AI)

**POST** `/skills/{skill_id}/evaluate/`

---

## 🔄 Swaps Endpoints

### Get Swaps

**GET** `/swaps/?type=all&status=pending`

Query Parameters:
- `type`: all|sent|received
- `status`: pending|accepted|declined|scheduled|in_progress|completed|cancelled

### Create Swap Request

**POST** `/swaps/`

```json
{
  "receiver": 2,
  "skill_offered": 5,
  "skill_requested": 8,
  "message": "Hi! I'd love to learn React from you while teaching Python.",
  "proposed_date": "2025-11-15T14:00:00Z",
  "duration_minutes": 60,
  "credits_amount": 1.0
}
```

### Accept Swap

**POST** `/swaps/{id}/accept/`

### Decline Swap

**POST** `/swaps/{id}/decline/`

### Schedule Swap

**POST** `/swaps/{id}/schedule/`

```json
{
  "confirmed_date": "2025-11-15T14:00:00Z",
  "meeting_link": "https://zoom.us/j/123456789"
}
```

### Start Swap

**POST** `/swaps/{id}/start/`

### Confirm Completion

**POST** `/swaps/{id}/confirm/`

### Cancel Swap

**POST** `/swaps/{id}/cancel/`

### Get Upcoming Swaps

**GET** `/swaps/upcoming/`

### Get Swap History

**GET** `/swaps/history/`

### Create Review

**POST** `/swaps/reviews/`

```json
{
  "swap_id": 123,
  "rating": 5,
  "comment": "Excellent session! Learned a lot.",
  "knowledge_rating": 5,
  "communication_rating": 5,
  "punctuality_rating": 5,
  "tags": ["helpful", "patient", "knowledgeable"],
  "is_public": true
}
```

### Get User Reviews

**GET** `/swaps/reviews/user/{user_id}/`

---

## 💬 Chat Endpoints

### Get Chat Rooms

**GET** `/chat/rooms/`

### Get Chat Room

**GET** `/chat/rooms/{id}/`

### Get or Create Chat Room for Swap

**GET** `/chat/rooms/swap/{swap_id}/`

### Get Messages

**GET** `/chat/rooms/{room_id}/messages/`

### Send Message (HTTP)

**POST** `/chat/rooms/{room_id}/messages/`

```json
{
  "message_type": "text",
  "content": "Hello! Looking forward to our session.",
  "metadata": {}
}
```

### Mark Messages as Read

**POST** `/chat/rooms/{room_id}/mark-read/`

---

## 🤖 AI Engine Endpoints

### Get Skill Matches

**GET** `/ai/matches/?limit=10`

**Response:**

```json
{
  "matches": [
    {
      "user": {
        "id": 5,
        "full_name": "Alice Johnson",
        "rating": 4.8,
        "skill_credits": 12.5
      },
      "match_score": 87.5,
      "reasons": [
        "Skill match: 90%",
        "Schedule compatibility: 85%",
        "Rating alignment: 88%"
      ],
      "complementary_skills": {
        "you_teach": [{"id": 1, "name": "Python", "level": "advanced"}],
        "they_teach": [{"id": 10, "name": "JavaScript", "level": "expert"}]
      }
    }
  ],
  "count": 1
}
```

### Get Recommendations

**GET** `/ai/recommendations/`

### Evaluate Skill (AI)

**POST** `/ai/evaluate/{skill_id}/`

---

## 🔌 WebSocket API (Real-time Chat)

### Connect

```javascript
const ws = new WebSocket('ws://localhost:8000/ws/chat/ROOM_ID/?token=ACCESS_TOKEN');

ws.onopen = () => {
  console.log('Connected to chat');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Message received:', data);
};
```

### Send Message

```javascript
ws.send(JSON.stringify({
  type: 'text',
  content: 'Hello!',
  metadata: {}
}));
```

### Message Types

**Incoming:**

```json
{
  "type": "message",
  "message": {
    "id": 123,
    "sender_id": 5,
    "sender_name": "Alice",
    "content": "Hello!",
    "created_at": "2025-11-07T12:00:00Z"
  }
}
```

```json
{
  "type": "user_join",
  "user_id": 5,
  "user_name": "Alice"
}
```

```json
{
  "type": "user_leave",
  "user_id": 5,
  "user_name": "Alice"
}
```

---

## 📊 Response Codes

- `200 OK`: Success
- `201 Created`: Resource created
- `204 No Content`: Success, no response body
- `400 Bad Request`: Invalid input
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Permission denied
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

## 🔒 Rate Limiting

- Anonymous users: 100 requests/hour
- Authenticated users: 1000 requests/hour
- Specific endpoints may have stricter limits

## 📖 Pagination

List endpoints support pagination:

```
GET /api/skills/search/?page=2&page_size=20
```

**Response:**

```json
{
  "count": 100,
  "next": "http://api.example.com/skills/?page=3",
  "previous": "http://api.example.com/skills/?page=1",
  "results": [...]
}
```

## 🔍 Filtering & Searching

Many endpoints support filtering:

```
GET /api/skills/search/?q=python&level=advanced&category=1
```

## 📝 Interactive API Docs

Visit these URLs for interactive documentation:

- **Swagger UI**: http://localhost:8000/api/docs/
- **ReDoc**: http://localhost:8000/api/redoc/
- **Schema**: http://localhost:8000/api/schema/

---

## 💡 Examples

### Complete User Registration & Swap Flow

```javascript
// 1. Register
const registerResponse = await fetch('http://localhost:8000/api/auth/register/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    full_name: 'John Doe',
    password: 'secure123',
    password2: 'secure123'
  })
});

const { tokens } = await registerResponse.json();
const accessToken = tokens.access;

// 2. Add a skill
await fetch('http://localhost:8000/api/skills/my-skills/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    name: 'Python',
    category: 1,
    level: 'advanced',
    can_teach: true,
    want_to_learn: false
  })
});

// 3. Find matches
const matchesResponse = await fetch('http://localhost:8000/api/ai/matches/', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});

const { matches } = await matchesResponse.json();

// 4. Create swap request
await fetch('http://localhost:8000/api/swaps/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    receiver: matches[0].user.id,
    skill_offered: 1,
    skill_requested: 5,
    message: 'Let\'s swap skills!',
    duration_minutes: 60,
    credits_amount: 1.0
  })
});
```

---

For more details, visit the interactive API documentation at `/api/docs/`.


