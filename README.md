# SmartStock — Restaurant OS (React.js + Node.js + Express + MySQL)

**Live Demo:** https://vamanan-project.onrender.com  
**Repository:** https://github.com/Vamanansrinivasan/Vamanan-Project

> Note: Hosted on Render's free tier — the first request after 15 minutes of inactivity may take ~30–50 seconds to wake up.

Full-stack migration of the **Smart Stock Replenishment System** from a single standalone HTML file into a structured **React.js (Vite)** frontend, **Node.js + Express** REST API backend, and **MySQL** database.

## Project Structure

```text
Design project Vams/
├── package.json              # Root scripts to install, build, and run both client & server
├── legacy/                   # Backup of the original standalone index.html & styles.css
├── server/                   # Node.js + Express + MySQL backend
│   ├── .env                  # Local environment variables (configure DB_PASSWORD here)
│   ├── .env.example          # Template for environment variables
│   ├── db/
│   │   ├── schema.sql        # MySQL tables & foreign keys
│   │   ├── seed.sql          # Initial inventory, menu, staff, bills, and summary logs
│   │   └── init.js           # Creates DB, applies schema, and seeds if empty
│   └── src/
│       ├── config/db.js      # mysql2/promise connection pool
│       ├── middleware/       # Express async wrapper & error handler
│       ├── routes/           # REST endpoints for auth, bootstrap, inventory, menu, billing, employees, analysis, summary
│       ├── utils/logger.js   # Shared DB helpers (summary logs, WhatsApp dispatch logs, joins)
│       └── index.js          # Express server entry point (port 5000)
└── client/                   # React.js (Vite) frontend
    ├── vite.config.js        # Proxies /api requests to http://localhost:5000
    ├── index.html
    └── src/
        ├── api/client.js     # Fetch wrapper for backend API
        ├── components/       # Modular React components
        ├── utils/helpers.js
        ├── styles.css
        ├── App.jsx
        └── main.jsx
```

## 1. Prerequisites

- **Node.js** 18+ (installed: check with `node -v`)
- **MySQL Server 8.0+** (or MariaDB / XAMPP / WAMP)

If MySQL is not installed yet on Windows, you can install it via:
```powershell
winget install Oracle.MySQL
```
(Or install MySQL Community Server / XAMPP from their official installers.)

## 2. Configure MySQL Environment

Edit `server/.env` and set your MySQL credentials:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smartstock_db
```

## 3. Install Dependencies

From the project root:

```powershell
npm run install:all
```

## 4. Start & Initialize the MySQL Database

MySQL 8.4 is installed at `C:\Program Files\MySQL\MySQL Server 8.4\` with a local project data directory at `server/mysql-data/` (`root` with empty password matching `server/.env`).

Start the local MySQL server (keep it running in a separate terminal):

```powershell
npm run db:start
```

*(Alternatively, run `C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql_configurator.exe` if you prefer registering MySQL as a global Windows service with a root password.)*

Then initialize the database (idempotent — safe to re-run):

```powershell
npm run db:init
```

This creates `smartstock_db`, runs `server/db/schema.sql`, and inserts the initial seed data from `server/db/seed.sql` (only if the `ingredients` table is empty).

## 5. Run the Application

Run both Express backend (`http://localhost:5000`) and React frontend (`http://localhost:5173`) together:

```powershell
npm run dev
```

Or run them separately:
- Backend only: `npm run dev:server`
- Frontend only: `npm run dev:client`

## 6. Production Build

```powershell
npm run build
npm start
```

When `client/dist` exists, Express automatically serves the built React app from `http://localhost:5000`.

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Express + MySQL connectivity status |
| `GET` | `/api/bootstrap` | Load full app state (stock, menu, bills, staff, attendance, logs, dispatches) |
| `POST` | `/api/auth/whatsapp` | Save WhatsApp recipient number & log activation |
| `GET/POST` | `/api/inventory` | List or add ingredients |
| `POST` | `/api/inventory/:id/restock` | Quick restock ingredient & dispatch alert |
| `DELETE` | `/api/inventory/:id` | Delete an ingredient |
| `GET/POST` | `/api/menu` | List or create menu dishes with ingredient recipes |
| `DELETE` | `/api/menu/:id` | Delete a menu item |
| `GET/POST` | `/api/bills` | List bills or create a bill (transactional stock deduction + low-stock alerts) |
| `GET/POST` | `/api/employees` | List employees & today's attendance, or enroll new employee |
| `PUT` | `/api/employees/:id/attendance` | Mark today's attendance & overtime hours |
| `GET` | `/api/analysis` | Aggregated financials & last 7 days revenue |
| `POST` | `/api/analysis/dispatch` | Log & dispatch daily financial analysis |
| `GET` | `/api/summary` | Fetch summary logs |
| `POST` | `/api/summary/executive` | Generate & dispatch full executive briefing |
| `POST` | `/api/summary/test` | Send test WhatsApp dispatch log |
