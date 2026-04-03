# Properties Portal

A full-stack property favourites application with JWT authentication, built with Django + React.

## Quick Start

### Prerequisites
- Python 3.8+, Node.js 18+, pip, npm

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd portal
```

### 2. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with your values

# Database setup
python3 manage.py migrate
python3 manage.py populate_properties  # Add sample data

# Start server
python3 manage.py runserver
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Setup environment
cp .env.example .env
# Edit .env if backend URL differs

# Start server
npm start
```

## Environment Variables

### Backend (.env)
```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
ACCESS_TOKEN_LIFETIME_MINUTES=1440
REFRESH_TOKEN_LIFETIME_DAYS=7
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/register/` | No | Create account |
| POST | `/api/login/` | No | Login |
| GET | `/api/me/` | Yes | Current user |
| GET | `/api/properties/` | Yes | List properties |
| POST | `/api/favourites/{id}/` | Yes | Add favourite |
| DELETE | `/api/favourites/{id}/remove/` | Yes | Remove favourite |

## Example User Flow

1. **Register**: Visit `/register` → Enter name, email, password → Account created
2. **Login**: Visit `/login` → Enter credentials → JWT tokens stored → Redirected to dashboard
3. **Browse**: Dashboard shows property listings with images
4. **Add Favourite**: Click 🤍 on a property → Added to "My Favourites" tab
5. **Remove Favourite**: Click ❤️ → Removed from favourites
6. **Logout**: Click logout → Tokens cleared → Redirected to login

## Security Features

- Passwords hashed with PBKDF2 (Django default)
- JWT authentication with 24h access / 7d refresh tokens
- Protected routes (frontend & backend)
- CORS configured for frontend origin
- Users can only access their own favourites

## Tech Stack

- **Backend**: Django, Django REST Framework, JWT
- **Frontend**: React, TypeScript, Axios
- **Database**: SQLite (dev)
