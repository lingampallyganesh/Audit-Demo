from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import audits, health, rates, runs
from app.core.config import settings
from app.core.database import init_database, session_scope
from app.services.rate_store import bootstrap_rate_master


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_database()
    with session_scope() as session:
        bootstrap_rate_master(session)
    yield


app = FastAPI(
    title=settings.project_name,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix=settings.api_prefix)
app.include_router(audits.router, prefix=settings.api_prefix)
app.include_router(rates.router, prefix=settings.api_prefix)
app.include_router(runs.router, prefix=settings.api_prefix)

if settings.frontend_dir and settings.frontend_dir.exists():
    app.mount("/", StaticFiles(directory=settings.frontend_dir, html=True), name="frontend")
