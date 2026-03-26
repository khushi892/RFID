"""
RFID TCP Reader — Phase 1 (bug-fixed)
Fixes applied:
  1. Removed duplicate handle_out (kept exit_time version, matches DB schema)
  2. Fixed key mismatch: process_data now checks "EPCID" not "EPC_ID"
  3. Uses shared DB pool from backend.db instead of raw connections
"""

import socket
import threading
import logging
import os
import time
import re
import json
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# ── Shared DB pool ────────────────────────────────
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
from backend.db import get_conn, release_conn

# ── MQTT ─────────────────────────────────────────
try:
    import paho.mqtt.client as mqtt
    MQTT_AVAILABLE = True
except ImportError:
    MQTT_AVAILABLE = False
    print("[WARN] paho-mqtt not installed!")

# ── Logging ───────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler("rfid_reader.log", encoding="utf-8"),
    ],
)
log = logging.getLogger("rfid_tcp")

# ── Config ────────────────────────────────────────
HOST            = os.getenv("READER_HOST", "172.31.33.74")
PORT            = int(os.getenv("READER_PORT", "5100"))
BUFFER_SIZE     = 4096
RECONNECT_DELAY = 5

MQTT_BROKER     = os.getenv("MQTT_BROKER", "broker.emqx.io")
MQTT_PORT       = int(os.getenv("MQTT_PORT", "1883"))
MQTT_USER       = os.getenv("MQTT_USERNAME", "admin")
MQTT_PASS       = os.getenv("MQTT_PASSWORD", "admin")
MQTT_TOPIC_GATE = os.getenv("MQTT_TOPIC_GATE", "Entry_gate_open")
MQTT_TOPIC_SCAN = os.getenv("MQTT_TOPIC_SCAN", "rfid/scan")

# ── Gate config ───────────────────────────────────
GATES = [g.strip() for g in os.getenv("GATES", "Main Gate").split(",")]
DEFAULT_GATE = GATES[0]  # first gate is the default

mqtt_client = None


# ── MQTT ──────────────────────────────────────────
def init_mqtt():
    global mqtt_client
    if not MQTT_AVAILABLE:
        return None
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
    mqtt_client.username_pw_set(MQTT_USER, MQTT_PASS)
    try:
        mqtt_client.connect(MQTT_BROKER, MQTT_PORT, 60)
        mqtt_client.loop_start()
        log.info(f"[MQTT] ✅ Connected to {MQTT_BROKER}:{MQTT_PORT}")
        return mqtt_client
    except Exception as e:
        log.error(f"[MQTT] Connection error: {e}")
        return None


def publish_gate_open():
    if mqtt_client:
        payload = {"Entry_gateflag": 1}
        try:
            mqtt_client.publish(MQTT_TOPIC_GATE, json.dumps(payload))
            log.info(f"[MQTT] Published gate open → {MQTT_TOPIC_GATE}")
        except Exception as e:
            log.error(f"[MQTT] Publish error: {e}")


def publish_scan(payload: dict):
    if mqtt_client:
        try:
            mqtt_client.publish(MQTT_TOPIC_SCAN, json.dumps(payload))
            log.info(f"[MQTT] Published scan → {MQTT_TOPIC_SCAN}")
        except Exception as e:
            log.error(f"[MQTT] Publish error: {e}")


# ── DB helpers ────────────────────────────────────
def check_epc(epc_id: str):
    """Look up employee by EPC tag. Returns dict or None."""
    conn = get_conn()
    if not conn:
        return None
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT emp_id, emp_name, mob_no, vehicle_no "
            "FROM employee_master WHERE epc_id = %s LIMIT 1",
            (epc_id,)
        )
        row = cur.fetchone()
        cur.close()
        return {"emp_id": row[0], "emp_name": row[1], "mob_no": row[2], "vehicle_no": row[3]} if row else None
    except Exception as e:
        log.error(f"[DB] check_epc error: {e}")
        return None
    finally:
        release_conn(conn)


def handle_in(epc_id: str, emp: dict, scan_time: datetime):
    """Insert entry record into vehicle_log."""
    conn = get_conn()
    if not conn:
        return
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO vehicle_log (epc_id, emp_id, entry_time, flag) "
            "VALUES (%s, %s, %s, %s)",
            (epc_id, emp["emp_id"] if emp else None, scan_time, "IN")
        )
        conn.commit()
        cur.close()
        log.info(f"[DB] ✅ IN record inserted for EPC {epc_id}")
    except Exception as e:
        log.error(f"[DB] handle_in error: {e}")
    finally:
        release_conn(conn)


def handle_out(epc_id: str, emp: dict, scan_time: datetime):
    """Update exit_time on the open IN record in vehicle_log."""
    conn = get_conn()
    if not conn:
        return
    try:
        cur = conn.cursor()
        cur.execute(
            "UPDATE vehicle_log SET exit_time = %s, flag = %s "
            "WHERE epc_id = %s AND flag = %s",
            (scan_time, "OUT", epc_id, "IN")
        )
        conn.commit()
        cur.close()
        log.info(f"[DB] ✅ OUT record updated for EPC {epc_id}")
    except Exception as e:
        log.error(f"[DB] handle_out error: {e}")
    finally:
        release_conn(conn)


# ── Payload handler ───────────────────────────────
def parse_timestamp(ts_str: str):
    for fmt in ("%d-%m-%y %H:%M", "%Y-%m-%d %H:%M:%S"):
        try:
            return datetime.strptime(ts_str, fmt)
        except Exception:
            pass
    return datetime.now()


def handle_payload(payload: dict):
    epc_id    = payload.get("EPCID", "").strip()
    flag      = payload.get("FLAG", "IN").strip().upper()
    ts_str    = payload.get("TIMESTAMP", "")
    scan_time = parse_timestamp(ts_str)

    log.info("")
    log.info("=" * 45)
    log.info(f"  FLAG         : {flag}")
    log.info(f"  EPC Received : {epc_id}")
    log.info(f"  Timestamp    : {scan_time.strftime('%d-%m-%Y %H:%M')}")
    log.info(f"  Gate         : {DEFAULT_GATE}")

    emp = check_epc(epc_id)

    publish_scan(payload)

    if emp:
        log.info(f"  ✅ PASS")
        log.info(f"  Employee  : {emp['emp_name']}")
        log.info(f"  EMP ID    : {emp['emp_id']}")
        log.info(f"  Mob No.   : {emp['mob_no']}")
        log.info(f"  Vehicle   : {emp['vehicle_no']}")
        publish_gate_open()
    else:
        log.info(f"  ❌ FAIL — EPC not found in master data!")

    if flag == "IN":
        handle_in(epc_id, emp, scan_time)
    else:
        handle_out(epc_id, emp, scan_time)

    log.info("=" * 45)


# ── TCP data parser ───────────────────────────────
def process_data(data: bytes):
    try:
        text = data.decode("utf-8", errors="ignore").strip()
    except Exception:
        text = data.hex()

    if not text:
        return

    log.info(f"[RAW] >>> {repr(text)}")

    # Try JSON — key is EPCID (fixed from original EPC_ID mismatch)
    try:
        payload = json.loads(text)
        if "EPCID" in payload:
            threading.Thread(target=handle_payload, args=(payload,), daemon=True).start()
            return
    except Exception:
        pass

    # Fallback: plain EPC string
    clean = re.sub(r"(?i)^(epc|tag)[:\s]*", "", text).strip()
    match = re.search(r"([0-9A-Fa-f]{8,24})", clean)
    epc_id = match.group(1).upper() if match else text
    fallback = {
        "EPCID":     epc_id,
        "TIMESTAMP": datetime.now().strftime("%d-%m-%y %H:%M"),
        "FLAG":      "IN",
    }
    threading.Thread(target=handle_payload, args=(fallback,), daemon=True).start()


# ── TCP client loop ───────────────────────────────
def run_client():
    log.info("=" * 50)
    log.info(" Smart Vehicle Tracking — RFID TCP Client")
    log.info(f" Connecting to : {HOST}:{PORT}")
    log.info(f" Gates         : {', '.join(GATES)}")
    log.info("=" * 50)

    while True:
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(10)
            sock.connect((HOST, PORT))
            log.info(f"[CLIENT] ✅ Connected to {HOST}:{PORT}")
            sock.settimeout(None)

            buffer = b""
            while True:
                chunk = sock.recv(BUFFER_SIZE)
                if not chunk:
                    raise ConnectionResetError("Server closed connection")

                buffer += chunk

                while b"\n" in buffer or b"\r" in buffer:
                    parts = re.split(b"[\r\n]+", buffer, maxsplit=1)
                    line, buffer = (parts[0], parts[1]) if len(parts) == 2 else (parts[0], b"")
                    line = line.strip()
                    if line:
                        process_data(line)

                if len(buffer) >= 4 and b"\n" not in buffer and b"\r" not in buffer:
                    process_data(buffer)
                    buffer = b""

        except (ConnectionRefusedError, ConnectionResetError, OSError) as e:
            log.warning(f"[CLIENT] Lost: {e}. Retry in {RECONNECT_DELAY}s...")
        except KeyboardInterrupt:
            log.info("[CLIENT] Stopped.")
            break
        finally:
            try:
                sock.close()
            except Exception:
                pass
        time.sleep(RECONNECT_DELAY)


# ── Entrypoint ────────────────────────────────────
if __name__ == "__main__":
    from backend.db import init_pool
    init_pool()
    init_mqtt()
    run_client()
