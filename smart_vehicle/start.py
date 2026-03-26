import os
import sys
import time
import subprocess
import signal
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def main():
    print("[START] Booting Smart Vehicle Tracking System...")

    host = os.getenv("API_HOST", "0.0.0.0")
    port = os.getenv("API_PORT", "8000")

    # Start FastAPI
    print(f"[START] Starting FastAPI Backend on {host}:{port}...")
    api_process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.main:app", "--host", host, "--port", port]
    )

    # Start RFID Reader
    print("[START] Starting RFID Reader process...")
    rfid_process = subprocess.Popen(
        [sys.executable, "-m", "rfid.reader"]
    )

    def shutdown_handler(signum, frame):
        print("\n[SHUTDOWN] Terminating processes gracefully...")
        # send terminate signal
        api_process.terminate()
        rfid_process.terminate()
        
        # wait for both to exit
        api_process.wait()
        rfid_process.wait()
        print("[SHUTDOWN] System stopped cleanly.")
        sys.exit(0)

    # Register the signal handler for Ctrl+C
    signal.signal(signal.SIGINT, shutdown_handler)
    # SIGTERM is usually for unix-like containers/systems termination 
    if os.name != 'nt':
        signal.signal(signal.SIGTERM, shutdown_handler)

    try:
        # Keep the main thread alive to catch keyboard interrupts
        while True:
            time.sleep(1)
            # If any process dies unexpectedly, exit gracefully.
            if api_process.poll() is not None or rfid_process.poll() is not None:
                print("[WARN] A background process died unexpectedly. Initiating shutdown...")
                shutdown_handler(None, None)
    except KeyboardInterrupt:
        pass # Caught by signal handler

if __name__ == "__main__":
    main()
