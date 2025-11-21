# 🎓 Swapskil - Skill Exchange Economy Platform

## 🌟 Overview

Swapskil is a revolutionary digital marketplace where users exchange skills instead of money. Learn what you need by teaching what you know!

## ✨ Key Features

- **🗓️ Smart Swap Calendar**: Automatic scheduling with mutual availability detection
- **📊 AI-Powered Skill Meter**: Dynamic skill evaluation and rating system
- **💬 Real-time Chat & Project Workspace**: Collaborate seamlessly with WebSocket support
- **🪙 Skill Credit Economy**: Trade time and knowledge, not money
- **🤖 AI Matching Algorithm**: Find perfect skill exchange partners
- **📈 Visual Analytics**: Track your progress with beautiful charts

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18**
- **Tailwind CSS** + **Framer Motion**
- **Zustand** (State Management)
- **Recharts** (Data Visualization)
- **Socket.io Client** (Real-time)

### Backend
- **Django 5.0**
- **Django REST Framework**
- **Django Channels** (WebSocket)
- **Celery** + **Redis** (Task Queue)
- **PostgreSQL** (Database)
- **JWT Authentication**

### AI/ML
- **OpenAI API** (Skill evaluation)
- **Sentence Transformers** (Skill matching)
- **scikit-learn** (ML models)

## 📦 Project Structure

```
skillswap/
├── backend/                 # Django Backend
│   ├── skillswap/          # Project settings
│   ├── apps/
│   │   ├── users/          # User management
│   │   ├── skills/         # Skill models & logic
│   │   ├── swaps/          # Swap requests & calendar
│   │   ├── chat/           # Real-time messaging
│   │   └── ai_engine/      # AI matching & evaluation
│   ├── requirements.txt
│   └── manage.py
├── frontend/               # Next.js Frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   ├── lib/          # Utilities & API
│   │   ├── store/        # Zustand stores
│   │   └── styles/       # Global styles
│   ├── package.json
│   └── next.config.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start Redis (in separate terminal)
redis-server

# Start Celery worker (in separate terminal)
celery -A skillswap worker -l info

# Run development server
python manage.py runserver
```

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Run development server
npm run dev
```

Visit:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api
- Django Admin: http://localhost:8000/admin

## 🎯 Core User Flow

1. **Sign Up**: Create account and list skills you can teach & want to learn
2. **AI Matching**: Get intelligent recommendations for skill swap partners
3. **Request Swap**: Send swap request with your availability
4. **Schedule**: System finds mutual free time and creates calendar event
5. **Collaborate**: Use real-time chat and workspace during session
6. **Rate & Review**: Provide feedback after session
7. **Earn Credits**: Build your skill economy profile

## 💰 Monetization Strategy

- **Transaction Fees**: 3% platform fee on each swap
- **Premium Membership**: Enhanced visibility, AI tools, priority matching
- **Corporate Access**: Companies can access talent pool
- **AI Learning Paths**: Personalized course recommendations

## 🧠 AI Features

### Skill Matching Algorithm
```
Matching Score = 
  0.4 × Skill Complementarity +
  0.3 × Availability Overlap +
  0.2 × Rating Compatibility +
  0.1 × Location/Timezone Match
```

### Skill Evaluation Criteria
- Portfolio quality
- Peer reviews
- Completed swaps
- AI-generated assessments
- Optional skill tests

## 📊 Database Schema

### Key Models
- **User**: Profile, credits, rating
- **Skill**: Name, category, AI score, level
- **SwapRequest**: Sender, receiver, skills, schedule, status
- **Message**: Real-time chat messages
- **Review**: Ratings and feedback

## 🔒 Security Features

- JWT-based authentication
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Encrypted sensitive data
- SQL injection prevention

## 🌐 API Documentation

Once running, access interactive API docs at:
- Swagger UI: http://localhost:8000/api/docs/
- ReDoc: http://localhost:8000/api/redoc/

## 🧪 Testing

```bash
# Backend tests
cd backend
python manage.py test

# Frontend tests
cd frontend
npm test
```

## 📱 Future Roadmap

- [ ] Mobile app (React Native)
- [ ] Blockchain integration (SkillCoin)
- [ ] AI Mentor Bot
- [ ] Group swap sessions
- [ ] Video conferencing integration
- [ ] Course marketplace
- [ ] Corporate dashboard

## 🤝 Contributing

This is a demonstration project. For production use, additional security hardening and testing would be required.

## 📄 License

MIT License

## 👥 Support

For questions or issues, please create an issue in the repository.

---

**Built with ❤️ for the skill economy revolution**


