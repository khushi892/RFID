"""
GET /api/track
Returns live vehicle tracking status — all vehicles that have an entry today.
Frontend expects: EPC_ID, EMP_ID, Emp_Name, Mob_No, Vehicle_No, Status, Last_Seen, Gate
"""

import os
from fastapi import APIRouter
from backend.db import get_conn, release_conn

router = APIRouter()

GATES = [g.strip() for g in os.getenv("GATES", "Main Gate").split(",")]
DEFAULT_GATE = GATES[0]


@router.get("/api/track")
def track():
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
                vl.flag,
                CASE
                    WHEN vl.exit_time IS NOT NULL THEN TO_CHAR(vl.exit_time, 'HH24:MI')
                    ELSE TO_CHAR(vl.entry_time, 'HH24:MI')
                END AS last_seen
            FROM vehicle_log vl
            LEFT JOIN employee_master em ON vl.emp_id = em.emp_id
            WHERE DATE(vl.entry_time) = CURRENT_DATE
            ORDER BY vl.entry_time DESC
        """)

        rows = cur.fetchall()
        cur.close()

        result = []
        for r in rows:
            flag = r[5]
            result.append({
                "EPC_ID":     r[0],
                "EMP_ID":     r[1],
                "Emp_Name":   r[2],
                "Mob_No":     r[3],
                "Vehicle_No": r[4],
                "Status":     "🟢 Inside" if flag == "IN" else "🔴 Outside",
                "Last_Seen":  r[6],
                "Gate":       DEFAULT_GATE,
            })
        return result

    except Exception as e:
        return [{"error": str(e)}]
    finally:
        release_conn(conn)
