# NetPulse – Network Operations Center Dashboard

NetPulse is a full-stack network operations and monitoring platform that provides a centralized dashboard for monitoring network devices, tracking performance, managing alerts, and handling incidents.

## Features

- **Network Overview:** Centralized dashboard displaying network health and operational metrics.
- **Device Management:** View and manage registered network devices.
- **Network Topology:** Visualize network connections and relationships.
- **Monitoring:** Track network performance metrics.
- **Alert Management:** View, acknowledge, and resolve network alerts.
- **Incident Management:** Create, prioritize, assign, investigate, resolve, and close incidents.
- **REST API:** Backend services built with FastAPI.
- **Database Migrations:** Version-controlled database schema using Alembic.
- **Automated Testing:** Backend tests using pytest and HTTPX.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Visualization | Recharts, React Flow |
| UI Icons | Lucide React |
| API Communication | Axios, REST |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL 16 |
| Migrations | Alembic |
| Containers | Docker, Docker Compose |
| Testing | Pytest, HTTPX |
| Version Control | Git |

## Project Structure

```text
NetPulse/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   ├── migrations/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Python 3.13
- Node.js and npm
- Docker Desktop
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/NetPulse.git
cd NetPulse
```

### 2. Configure environment variables

Create a local `.env` file from the provided template:

```powershell
Copy-Item .env.example .env
```

Configure these variables in `.env`:

```env
POSTGRES_DB=netpulse_db
POSTGRES_USER=netpulse_user
POSTGRES_PASSWORD=your_secure_password
```

The backend defaults to PostgreSQL at `127.0.0.1:5433`.

### 3. Start PostgreSQL

Start Docker Desktop, then run:

```bash
docker compose up -d postgres
```

Check the database container:

```bash
docker compose ps
```

### 4. Set up the backend

From the project root:

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Apply database migrations:

```powershell
alembic upgrade head
```

Start the backend:

```powershell
uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

Swagger API documentation: http://127.0.0.1:8000/docs

Health check: http://127.0.0.1:8000/api/v1/health

### 5. Set up the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

- **Frontend:** [Open NetPulse](http://localhost:5173)

The default API URL is `http://127.0.0.1:8000/api/v1`. It can be overridden using `VITE_API_BASE_URL`.

## Running Tests

From the backend directory, with the virtual environment activated:

```bash
python -m pytest -v
```

The current backend test suite contains 12 passing tests covering health checks and incident management.

## Frontend Build and Lint

From the frontend directory:

```bash
npm run build
npm run lint
```

## API Modules

The backend provides versioned REST API modules under `/api/v1`:

- Devices
- Monitoring
- Alerts
- Incidents

Explore available endpoints and schemas through the Swagger documentation at `/docs`.

## Security and Configuration

- Keep database credentials in the local `.env` file.
- Never commit `.env` or other secrets.
- Use `.env.example` as a configuration template.
- Review environment-specific settings before deployment.

---

**NetPulse – Centralized Network Monitoring and Incident Management.**
