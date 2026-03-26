# Smart Vehicle Tracking System

A robust system integrating an RFID reader, a PostgreSQL database, and a FastAPI backend to track vehicles seamlessly entering and exiting designated gates.

## Project Structure

```
smart_vehicle/
├── rfid/
│   └── reader.py        # RFID logic & TCP connection to the hardware reader
├── backend/
│   ├── main.py          # FastAPI application & cors config
│   ├── db.py            # Shared PostgreSQL connection pool setup
│   └── routes/          # API endpoints (summary, daily, monthly, employee, track)
├── frontend/            # Frontend Web App (dashboard and UI endpoints)
├── .env                 # Centralized configuration (Database, MQTT, API, Gates)
├── requirements.txt     # Python dependencies
└── start.py             # Main parallel launcher script
```

## Prerequisites
- Python 3.8+
- PostgreSQL server instance
- Configured Database with the required schema (`employee_master`, `vehicle_log`)

## Setup Instructions

1. **Install Dependencies**
   Run the following command to download requirements:
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment (`.env`)**
   Review the `.env` file in the root directory. Ensure that `DB_HOST`, `DB_USER`, `DB_PASS`, `READER_HOST` and your `GATES` config map correctly to your environments logic.

3. **Run the Application**
   To boot both the RFID reader daemon and the FastAPI Web Server (uvicorn), simply run:
   ```bash
   python start.py
   ```
   
   *Tip: To stop the server gracefully, press `Ctrl+C` in your terminal. This will ensure connections to both endpoints handle termination safely.*

## Viewing Interactive API Docs
By default, the backend launches on port 8000. Interactive endpoints can be accessed at:
- Swagger UI: `http://localhost:8000/docs`
- Redoc UI: `http://localhost:8000/redoc`
