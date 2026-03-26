"""
Smart Vehicle Tracking System — FastAPI Backend
Mounts all route modules, configures CORS, initialises DB pool on startup.
"""

import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from backend.db import init_pool, close_pool
from backend.routes import summary, daily, monthly, employee, track

log = logging.getLogger("backend")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ──
    init_pool()
    log.info("[API] ✅ Smart Vehicle backend started")
    yield
    # ── Shutdown ──
    close_pool()
    log.info("[API] Pool closed, shutting down")


app = FastAPI(
    title="Smart Vehicle Tracking API",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS — allow frontend dev server ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount all route modules ──
app.include_router(summary.router)
app.include_router(daily.router)
app.include_router(monthly.router)
app.include_router(employee.router)
app.include_router(track.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Smart Vehicle Tracking API"}








