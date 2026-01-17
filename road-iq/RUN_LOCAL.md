# Quick Run Guide - Local Development

## Step 1: Navigate to the correct directory

You're currently in `/Users/ishaansharma/projects/RoadIQ` but you need to be in `road-iq`:

```bash
cd road-iq
```

## Step 2: Set up Backend (Terminal 1)

```bash
# Navigate to backend
cd road-iq/backend

# Create virtual environment (if not exists)
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Go back to root and set up .env file
cd ..
cp env.example .env
# Edit .env if needed (especially DATABASE_URL)

# Run migrations (this adds the impact field)
cd backend
alembic upgrade head

# Start backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will run on: **http://localhost:8000**

## Step 3: Set up Frontend (Terminal 2 - NEW TERMINAL)

```bash
# Navigate to frontend
cd road-iq/frontend

# Install dependencies (first time only)
npm install

# Start frontend dev server
npm run dev
```

Frontend will run on: **http://localhost:5173**

## OR Use the Helper Scripts

**Terminal 1 (Backend):**
```bash
cd road-iq
./start_backend.sh
```

**Terminal 2 (Frontend):**
```bash
cd road-iq
./start_frontend.sh
```

## Important Notes

1. **Database**: Make sure PostgreSQL is running. If not installed:
   ```bash
   brew install postgresql@15
   brew services start postgresql@15
   createdb road_iq
   ```

2. **.env file**: Make sure you have a `.env` file in `road-iq/` directory:
   ```bash
   cd road-iq
   cp env.example .env
   # Edit .env with your database credentials
   ```

3. **Model**: For testing, you can enable mock mode in `.env`:
   ```
   USE_MOCK_INFERENCE=true
   ```

## Troubleshooting

- **"alembic: command not found"**: Make sure virtual environment is activated (`source venv/bin/activate`)
- **"Database connection error"**: Check PostgreSQL is running and `.env` has correct DATABASE_URL
- **Port 8000 in use**: Kill the process or change port in uvicorn command
