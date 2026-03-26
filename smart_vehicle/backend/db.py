"""
Shared PostgreSQL connection pool.
Used by both FastAPI routes and the RFID reader.
"""

import os
import logging
from psycopg2 import pool
from dotenv import load_dotenv

load_dotenv()

log = logging.getLogger("db")

_pool = None  # module-level singleton


def init_pool():
    """Call once at startup to initialise the connection pool."""
    global _pool
    try:
        _pool = pool.ThreadedConnectionPool(
            minconn=2,
            maxconn=10,
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", "5432")),
            dbname=os.getenv("DB_NAME", "smart_vehicle_db"),
            user=os.getenv("DB_USER", "postgres"),
            password=os.getenv("DB_PASS", "Passw0rd"),
            connect_timeout=5,
        )
        log.info("[DB] ✅ Connection pool initialised")
    except Exception as e:
        log.error(f"[DB] ❌ Failed to initialise pool: {e}")
        _pool = None


def get_conn():
    """Borrow a connection from the pool. Returns None if pool is unavailable."""
    if _pool is None:
        log.error("[DB] Pool not initialised — call init_pool() at startup")
        return None
    try:
        return _pool.getconn()
    except Exception as e:
        log.error(f"[DB] Failed to get connection: {e}")
        return None


def release_conn(conn):
    """Return a connection back to the pool."""
    if _pool and conn:
        try:
            _pool.putconn(conn)
        except Exception as e:
            log.error(f"[DB] Failed to release connection: {e}")


def close_pool():
    """Call on shutdown to cleanly close all connections."""
    global _pool
    if _pool:
        _pool.closeall()
        _pool = None
        log.info("[DB] Pool closed")
