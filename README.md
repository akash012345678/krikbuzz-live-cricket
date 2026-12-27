# Krikbuzz Live

A real-time cricket live-scoring and match companion platform built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, and native WebSockets.

## Technology Stack

**Frontend**
- React.js (Vite)
- JavaScript
- Tailwind CSS
- React Router

**Backend**
- Node.js & Express.js (ES Modules)
- MongoDB Atlas & Mongoose
- Native WebSocket (`ws`)

## Project Structure

```text
krikbuzz-live-cricket/
├── client/                 # React + Vite frontend
├── server/                 # Express + Mongoose backend
│   ├── src/
│   │   ├── config/         # Database & app configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Error handling & auth middleware
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Business logic & external services
│   │   ├── simulator/      # Match simulation engine
│   │   ├── utils/          # Shared helpers
│   │   └── websocket/      # Native WebSocket server
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd krikbuzz-live-cricket
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and configure:
- `PORT` – Server port (default: `5000`)
- `NODE_ENV` – Environment (`development` or `production`)
- `MONGODB_URI` – MongoDB Atlas connection string
- `CLIENT_URL` – Frontend origin for CORS (default: `http://localhost:5173`)

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env` and configure:
- `VITE_API_BASE_URL` – Backend API base URL (default: `http://localhost:5000/api`)

## Development Commands

**Start Backend (from `server/`)**
```bash
npm run dev
```

**Start Frontend (from `client/`)**
```bash
npm run dev
```

## Health Check

Verify the backend is running:
```bash
GET http://localhost:5000/api/health
```
Expected response:
```json
{
  "status": "ok"
}
```
