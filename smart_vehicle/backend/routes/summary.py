"""
GET /api/summary
Returns dashboard stats: total tracked today, currently inside, exited today, total employees.
"""

from fastapi import APIRouter
from backend.db import get_conn, release_conn

router = APIRouter()


@router.get("/api/summary")
def summary():
    conn = get_conn()
    if not conn:
        return {"total_vehicles": 0, "inside_now": 0, "exited_today": 0, "total_employees": 0}

    try:
        cur = conn.cursor()

        # Total vehicle log entries today (distinct entry records)
        cur.execute(
            "SELECT COUNT(*) FROM vehicle_log "
            "WHERE DATE(entry_time) = CURRENT_DATE"
        )
        total_vehicles = cur.fetchone()[0]

        # Currently inside = flag = 'IN' (entered today, not yet exited)
        cur.execute(
            "SELECT COUNT(*) FROM vehicle_log "
            "WHERE flag = 'IN' AND DATE(entry_time) = CURRENT_DATE"
        )
        inside_now = cur.fetchone()[0]

        # Exited today = flag = 'OUT' with exit_time today
        cur.execute(
            "SELECT COUNT(*) FROM vehicle_log "
            "WHERE flag = 'OUT' AND DATE(exit_time) = CURRENT_DATE"
        )
        exited_today = cur.fetchone()[0]

        # Total registered employees
        cur.execute("SELECT COUNT(*) FROM employee_master")
        total_employees = cur.fetchone()[0]

        cur.close()

        return {
            "total_vehicles": total_vehicles,
            "inside_now": inside_now,
            "exited_today": exited_today,
            "total_employees": total_employees,
        }
    except Exception as e:
        return {"error": str(e), "total_vehicles": 0, "inside_now": 0, "exited_today": 0, "total_employees": 0}
    finally:
        release_conn(conn)
