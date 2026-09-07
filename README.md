# RMG Associate Resource Management Portal

Enterprise bench management and resource matching portal for InnovaSolutions.

## Repository Structure

```
rmg-associate-tracker/
├── frontend/               ← React 19 + Vite + Tailwind (shadcn/ui)
│   ├── src/
│   │   ├── components/     ← All UI components
│   │   ├── pages/          ← AssociateList, Dashboard, etc.
│   │   ├── services/       ← API client (fetch wrappers)
│   │   └── lib/            ← Utilities
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example        ← Copy to .env and set VITE_API_BASE_URL
│
├── backend/                ← ASP.NET Core 8 Web API (.NET 8 LTS)
│   ├── RMG.Api/            ← Controllers, Program.cs, appsettings
│   ├── RMG.Application/    ← Interfaces, DTOs
│   ├── RMG.Infrastructure/ ← EF Core, Sync services, Matching engine
│   ├── RMG.Domain/         ← Entities, Enums
│   ├── RMG.Tests/          ← Unit tests
│   ├── RMG.slnx            ← .NET Solution file
│   ├── start-api.bat       ← One-click dev API start
│   └── grant_db_access.sql ← First-time DB access setup
│
├── .gitignore
├── README.md
└── Sql queries.txt         ← Reference SQL queries
```

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- .NET 8 SDK
- SQL Server Express (`GGKU5DELL1648\SQLEXPRESS`) with `RMGPortalDB`

### 1. Backend Setup

```cmd
:: Grant DB access (run in SSMS once):
backend\grant_db_access.sql

:: Start the API:
backend\start-api.bat
:: API runs at http://localhost:5062
:: Swagger UI at http://localhost:5062/swagger
```

### 2. Frontend Setup

```cmd
cd frontend
copy .env.example .env
:: Edit .env: set VITE_API_BASE_URL=http://localhost:5062

npm install
npm run dev
:: App runs at http://localhost:5173
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS v4, shadcn/ui |
| Backend | ASP.NET Core 8, EF Core 8, Dapper |
| Database (target) | SQL Server Express — RMGPortalDB |
| Database (source 1) | ePAS SQL Server (10.118.21.216) — read-only sync |
| Database (source 2) | ECP_dev SQL Server (ACSGDKPA001) — read-only sync |

## API Base URL

- **Development**: `http://localhost:5062`  
- Set in `frontend/.env` as `VITE_API_BASE_URL`
