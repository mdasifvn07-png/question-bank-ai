from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from utils.db import connect_db, close_db
from routes import auth, questions

# Load our .env file variables into the environment
load_dotenv()

# lifespan handles startup and shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()   # runs when server STARTS
    yield
    await close_db()     # runs when server STOPS

# Create the FastAPI application
app = FastAPI(
    title="Question Bank AI",
    description="AI-powered MCQ generator for competitive exams",
    version="1.0.0",
    lifespan=lifespan
)

# CORS — allows our React app (port 5173) to talk to this server (port 8000)
# Without this, the browser will BLOCK the connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register route files — each adds its own set of API URLs
app.include_router(auth.router,      prefix="/api/auth",      tags=["Auth"])
app.include_router(questions.router, prefix="/api/questions", tags=["Questions"])

# Root health check — visit http://localhost:8000 to confirm server runs
@app.get("/")
async def root():
    return {"status": "✅ Server is running!"}