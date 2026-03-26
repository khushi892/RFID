"""
GET /api/daily
Returns today's vehicle log entries joined with employee_master.
Frontend expects: EPC_ID, EMP_ID, Emp_Name, Mob_No, Vehicle_No, Entry_Time, Exit_Time, Flag, Status
"""

from fastapi import APIRouter
from backend.db import get_conn, release_conn

router = APIRouter()


@router.get("/api/daily")
def daily():
    conn = get_conn()
    if not conn:
        return []

    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                vl.epc_id,
                vl.emp_id,
                COALESCE(em.emp_name, '—')   AS emp_name,
                COALESCE(em.mob_no, '—')     AS mob_no,
                COALESCE(em.vehicle_no, '—') AS vehicle_no,
                TO_CHAR(vl.entry_time, 'HH24:MI')  AS entry_time,
                CASE
                    WHEN vl.exit_time IS NOT NULL THEN TO_CHAR(vl.exit_time, 'HH24:MI')
                    ELSE '—'
                END AS exit_time,
                vl.flag
            FROM vehicle_log vl
            LEFT JOIN employee_master em ON vl.emp_id = em.emp_id
            WHERE DATE(vl.entry_time) = CURRENT_DATE
            ORDER BY vl.entry_time DESC
        """)

        rows = cur.fetchall()
        cur.close()

        result = []
        for r in rows:
            result.append({
                "EPC_ID":     r[0],
                "EMP_ID":     r[1],
                "Emp_Name":   r[2],
                "Mob_No":     r[3],
                "Vehicle_No": r[4],
                "Entry_Time": r[5],
                "Exit_Time":  r[6],
                "Flag":       r[7],
                "Status":     "🟢 Inside" if r[7] == "IN" else "🔴 Outside",
            })
        return result

    except Exception as e:
        return [{"error": str(e)}]
    finally:
        release_conn(conn)
