# ⚡ SkillSwap Quick Start Guide

Get SkillSwap running locally in 15 minutes!

## 🚀 Quick Setup

### 1. Clone Repository

```bash
git clone https://github.com/yourorg/skillswap.git
cd skillswap
```

### 2. Backend Setup (5 minutes)

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env with your settings (at minimum, set SECRET_KEY)
nano .env
```

**Minimal `.env` configuration:**

```env
SECRET_KEY=your-secret-key-here-make-it-long-and-random
DEBUG=True
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/skillswap_db
REDIS_URL=redis://localhost:6379/0
OPENAI_API_KEY=  # Optional: Leave empty for basic features
```

### 3. Database Setup (2 minutes)

```bash
# Create PostgreSQL database
createdb skillswap_db

# Or using psql
psql -U postgres
CREATE DATABASE skillswap_db;
\q

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

### 4. Load Sample Data (Optional)

```bash
python manage.py shell
```

```python
from apps.skills.models import SkillCategory

categories = [
    {'name': 'Programming', 'icon': 'code', 'color': '#3b82f6'},
    {'name': 'Design', 'icon': 'palette', 'color': '#8b5cf6'},
    {'name': 'Languages', 'icon': 'globe', 'color': '#10b981'},
    {'name': 'Music', 'icon': 'music', 'color': '#f59e0b'},
]

for cat in categories:
    SkillCategory.objects.create(**cat)

exit()
```

### 5. Start Backend (3 terminals)

```bash
# Terminal 1: Django server
python manage.py runserver

# Terminal 2: Redis (new terminal)
redis-server

# Terminal 3: Celery worker (new terminal)
cd backend
source venv/bin/activate
celery -A skillswap worker -l info
```

Backend is now running at: **http://localhost:8000**

### 6. Frontend Setup (3 minutes)

```bash
# New terminal
cd frontend

# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local

# Start development server
npm run dev
```

Frontend is now running at: **http://localhost:3000**

## ✅ Verify Installation

1. Open **http://localhost:3000** in your browser
2. You should see the SkillSwap landing page
3. Click "Get Started" to register
4. Visit **http://localhost:8000/admin** for Django admin panel

## 📝 Test the Features

### Register a User

1. Go to http://localhost:3000/register
2. Create an account
3. Log in

### Add Skills

1. Navigate to Dashboard
2. Click "My Skills"
3. Add skills you can teach
4. Add skills you want to learn

### Find Matches

1. Go to "Discover"
2. Browse available skills
3. AI will recommend matching partners

### Create a Swap

1. Find a user with complementary skills
2. Send a swap request
3. Schedule a session

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Database Connection Error

```bash
# Check PostgreSQL is running
brew services start postgresql  # macOS
sudo systemctl start postgresql  # Linux
```

### Redis Connection Error

```bash
# Check Redis is running
brew services start redis  # macOS
sudo systemctl start redis  # Linux
```

### Module Import Errors

```bash
# Reinstall dependencies
cd backend
pip install -r requirements.txt --force-reinstall
```

## 📚 Next Steps

- Read the full [README.md](README.md)
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Explore the API at http://localhost:8000/api/docs/
- Join our Discord community (link)

## 🆘 Get Help

- [Documentation](https://docs.skillswap.com)
- [GitHub Issues](https://github.com/yourorg/skillswap/issues)
- [Community Discord](https://discord.gg/skillswap)

---

**Happy Skill Swapping! 🎓**


