# LifeSphere AI-X FastAPI Backend

## Installation Instructions

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables (copy `.env.example` to `.env`):
   ```bash
   cp .env.example .env
   ```

## Running the Development Server

Start the FastAPI backend with Uvicorn:
```bash
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```

## API Documentation

Once running, access interactive API documentation at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Running Automated Tests

Run pytest to execute the complete backend test suite:
```bash
pytest backend/tests/test_backend.py -v
```
