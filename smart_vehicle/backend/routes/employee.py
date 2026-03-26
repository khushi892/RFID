"""
GET /api/employees       — list all employees (for dropdown)
GET /api/employee/{id}   — vehicle log history for one employee (last 30 days)

Employees list expects: EMP_ID, Emp_Name, Mob_No, Vehicle_No, EPC_ID
Employee detail expects: Date, EPC_ID, Vehicle_No, Entry_Time, Exit_Time, Total_Duration
"""

from fastapi import APIRouter
from backend.db import get_conn, release_conn

router = APIRouter()


@router.get("/api/employees")
def employees():
    conn = get_conn()
    if not conn:
        return []

    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT emp_id, emp_name, mob_no, vehicle_no, epc_id "
            "FROM employee_master ORDER BY emp_name"
        )
        rows = cur.fetchall()
        cur.close()

        return [
            {
                "EMP_ID":     r[0],
                "Emp_Name":   r[1],
                "Mob_No":     r[2],
                "Vehicle_No": r[3],
                "EPC_ID":     r[4],
            }
            for r in rows
        ]
    except Exception as e:
        return [{"error": str(e)}]
    finally:
        release_conn(conn)


@router.get("/api/employee/{emp_id}")
def employee_detail(emp_id: str):
    conn = get_conn()
    if not conn:
        return []

    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT
                TO_CHAR(vl.entry_time, 'DD-Mon-YYYY')   AS date,
                vl.epc_id,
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
            WHERE vl.emp_id = %s
              AND vl.entry_time >= CURRENT_DATE - INTERVAL '30 days'
            ORDER BY vl.entry_time DESC
        """, (emp_id,))

        rows = cur.fetchall()
        cur.close()

        return [
            {
                "Date":           r[0],
                "EPC_ID":         r[1],
                "Vehicle_No":     r[2],
                "Entry_Time":     r[3],
                "Exit_Time":      r[4],
                "Total_Duration": r[5],
            }
            for r in rows
        ]
    except Exception as e:
        return [{"error": str(e)}]
    finally:
        release_conn(conn)
