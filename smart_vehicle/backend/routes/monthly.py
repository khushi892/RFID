"""
GET /api/monthly?year=2026&month=3
Returns vehicle log entries for the given month joined with employee_master.
Frontend expects: Date, EPC_ID, EMP_ID, Emp_Name, Mob_No, Vehicle_No, Entry_Time, Exit_Time, Total_Duration
"""

from fastapi import APIRouter, Query
from backend.db import get_conn, release_conn

router = APIRouter()


@router.get("/api/monthly")
def monthly(year: int = Query(...), month: int = Query(...)):
    conn = get_conn()
    if not conn:
        return []

    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                TO_CHAR(vl.entry_time, 'DD-Mon-YYYY')   AS date,
                vl.epc_id,
                vl.emp_id,
                COALESCE(em.emp_name, '—')               AS emp_name,
                COALESCE(em.mob_no, '—')                 AS mob_no,
                COALESCE(em.vehicle_no, '—')             AS vehicle_no,
                TO_CHAR(vl.entry_time, 'HH24:MI')       AS entry_time,
                CASE
                    WHEN vl.exit_time IS NOT NULL THEN TO_CHAR(vl.exit_time, 'HH24:MI')
                    ELSE '—'
                END AS exit_time,
                CASE
                    WHEN vl.exit_time IS NOT NULL THEN
                        CONCAT(
                            EXTRACT(HOUR FROM (vl.exit_time - vl.entry_time))::int, 'h ',
                            EXTRACT(MINUTE FROM (vl.exit_time - vl.entry_time))::int, 'm'
                        )
                    ELSE '—'
                END AS total_duration
            FROM vehicle_log vl
            LEFT JOIN employee_master em ON vl.emp_id = em.emp_id
            WHERE EXTRACT(YEAR FROM vl.entry_time) = %s
              AND EXTRACT(MONTH FROM vl.entry_time) = %s
            ORDER BY vl.entry_time DESC
        """, (year, month))

        rows = cur.fetchall()
        cur.close()

        result = []
        for r in rows:
            result.append({
                "Date":           r[0],
                "EPC_ID":         r[1],
                "EMP_ID":         r[2],
                "Emp_Name":       r[3],
                "Mob_No":         r[4],
                "Vehicle_No":     r[5],
                "Entry_Time":     r[6],
                "Exit_Time":      r[7],
                "Total_Duration": r[8],
            })
        return result

    except Exception as e:
        return [{"error": str(e)}]
    finally:
        release_conn(conn)
