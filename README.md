# SpendWise — Personal Expense Tracker

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application that helps students and young professionals track income and expenses, visualize category-wise spending habits, and manage monthly spending budgets.

Built with clean, readable, and modular code designed to be easy to maintain and explain during technical interviews.

---

## Features

- **Dashboard Overview**
  - Displays **Total Income**, **Total Expenses**, and **Available Balance** calculated directly from MongoDB.
  - Shows a **Monthly Budget** summary card with spent amount, remaining funds, progress bar, and over-budget warning indicator.
  - Lists the **5 most recent transactions** with quick edit/delete actions and a link to the full history.
  - Renders a **Category-wise Expense Summary** with totals, item counts, percentages, and color-coded progress bars.
- **Transaction Management (Full CRUD)**
  - Add **income** and **expense** transactions with title, amount, category, date, and type.
  - Edit existing transactions using a reusable modal form pre-filled with the selected entry.
  - Delete transactions with an explicit confirmation dialog to prevent accidental removal.
  - Dashboard totals, category summary, filtered history, and monthly budget status refresh immediately after every change.
- **Transaction Filtering**
  - Filter by **type** (`income` / `expense`), **category**, **month** (`YYYY-MM`), or exact **date** (`YYYY-MM-DD`).
  - Selecting a `Month` automatically clears `Date` (and vice versa) to avoid conflicting queries.
 - Clear Filters action and helpful empty states when no records exist or match.
- **Monthly Budget Management**
  - Dedicated **Budgets** page with month picker (`YYYY-MM`).
  - Set or update a monthly spending limit stored in MongoDB Atlas.
  - Displays **Monthly Budget**, **Spent This Month**, **Remaining Budget**, and a visual progress bar.
  - Automatic status alerts:
    - **On Track** (under 80% used)
    - **Approaching Budget Limit** (80%–100% used)
    - **Budget Exceeded!** (over 100% used, showing exact overspent amount)
- **Validation & Error Handling**
  - Client-side form validation and server-side Express validation middleware.
  - Rejects empty titles, missing/zero/negative/non-numeric amounts, invalid types, empty or overlong categories, invalid calendar dates (e.g. `2026-02-31`), invalid month formats, malformed JSON, and invalid MongoDB ObjectIds.
  - Clear HTTP status codes (`200`, `201`, `400`, `404`, `409`, `500`), loading spinners, success banners, and user-friendly error alerts.
- **Responsive Design**
  - Clean desktop layout with a fixed dark navigation sidebar.
  - Mobile-friendly (`390×844` verified) with a collapsible slide-over menu and stacked transaction cards.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React.js 18, Vite 6, plain CSS (custom properties & responsive media queries), Lucide React icons |
| **API Client** | Native Fetch API |
| **Backend** | Node.js, Express.js 4, CORS, dotenv |
| **Database** | MongoDB Atlas with Mongoose 8 |
| **Dev Tools** | nodemon |

---

## Architecture & Folder Structure

Backend request flow:
`Request → Route → Validation Middleware → Controller → Mongoose Model → MongoDB Atlas` (with centralized `notFound` and `errorHandler` middleware).

```text

SpendWise/
├── .gitignore
├── README.md
├── CODE0_ACTIVITIES.md
├── Screenshots/
│   ├── dashboard.png
│   ├── transactions.png
│   └── budget.png
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection using process.env.MONGO_URI
│   ├── models/
│   │   ├── Transaction.js          # Transaction schema with validation & indexes
│   │   └── Budget.js               # Monthly budget schema (unique YYYY-MM)
│   ├── controllers/
│   │   ├── transactionController.js # CRUD, filtering & aggregation summary
│   │   └── budgetController.js      # Get/upsert monthly budget & spent calc
│   ├── routes/
│   │   ├── transactionRoutes.js    # /api/transactions routes (/summary before /:id)
│   │   └── budgetRoutes.js         # /api/budgets/:month routes
│   ├── middleware/
│   │   ├── validate.js             # Input, ObjectId & month validation
│   │   └── errorHandler.js         # Centralized 404 & error responses
│   ├── server.js                   # Express app entry point (connects DB before listen)
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example                # Safe environment variable template
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── package-lock.json
    ├── .env.example
    └── src/
        ├── components/
        │   ├── AlertBanner.jsx
        │   ├── BudgetOverview.jsx
        │   ├── CategorySummary.jsx
        │   ├── ConfirmDialog.jsx
        │   ├── LoadingSpinner.jsx
        │   ├── Sidebar.jsx
        │   ├── SummaryCards.jsx
        │   ├── TransactionFilters.jsx
        │   ├── TransactionForm.jsx
        │   └── TransactionTable.jsx
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Transactions.jsx
        │   └── Budgets.jsx
        ├── services/
        │   ├── api.js
        │   ├── categories.js
        │   └── format.js
        ├── styles/
        │   └── global.css
        ├── App.jsx
        └── main.jsx

```        
---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API server status and MongoDB connection |
| `GET` | `/api/transactions` | List transactions (supports `?type=`, `?category=`, `?month=`, `?date=`, `?startDate=`, `?endDate=`) |
| `GET` | `/api/transactions/summary` | Get total income, total expenses, balance, category breakdown & latest 5 transactions (optional `?month=YYYY-MM`) |
| `GET` | `/api/transactions/:id` | Get a single transaction by MongoDB ObjectId |
| `POST` | `/api/transactions` | Create a new income or expense transaction |
| `PUT` | `/api/transactions/:id` | Update an existing transaction by ID |
| `DELETE` | `/api/transactions/:id` | Delete a transaction by ID |
| `GET` | `/api/budgets/:month` | Get budget limit, spent amount, remaining, percentage used & exceeded status for `YYYY-MM` |
| `PUT` | `/api/budgets/:month` | Create or update the monthly budget for `YYYY-MM` |

---

## Environment Variables

Never commit real `.env` files to GitHub (`.env` is included in `.gitignore`). Use the provided `.env.example` files as templates.

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/spendwise?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`, optional)
```env
VITE_API_URL=http://localhost:5000/api
```
*(If omitted, the frontend defaults to `http://localhost:5000/api`.)*

---

## Local Setup Instructions

### Prerequisites
- **Node.js** (v18+ recommended; tested on `v24.12.0`)
- **npm** (tested on `11.6.2`)
- A **MongoDB Atlas** cluster (or local MongoDB URI)

### 1. Clone the Repository
```bash
git clone https://github.com/Anirudh-ak25/SpendWise.git
cd SpendWise
```

### 2. Configure & Start the Backend
```bash
cd backend
npm install
```
Create `backend/.env` based on `backend/.env.example` and add your MongoDB Atlas connection string. Then start the server:
```bash
npm run dev
```
The server connects to MongoDB Atlas **before** listening at `http://localhost:5000`. Verify with:
```text
GET http://localhost:5000/api/health
```

### 3. Configure & Start the Frontend
Open a second terminal from the project root:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

### Production Build (Frontend)
```bash
cd frontend
npm run build
```

---

## Screenshots

### Dashboard View
![Dashboard](Screenshots/dashboard.png)

### Transactions View
![Transactions](Screenshots/transactions.png)

### Budgets View
![Budgets](Screenshots/budget.png)


---

## Testing Summary

All features were tested end-to-end against live **MongoDB Atlas** storage using temporary test data (cleaned up afterward):

- **Backend API Test Suite (Stage 3):** **46/46 PASSED**
  - Health check, full CRUD (`POST`, `GET`, `PUT`, `DELETE`), filtering (`type`, case-insensitive `category`, `date`, `startDate`/`endDate`, `month`), summary calculations, budget upsert/exceeded detection, fresh server-restart persistence, and validation/error handling (`400`/`404` for empty title, missing/zero/negative/non-numeric amount, invalid type, empty/non-string/overlong category, invalid date including `2026-02-31`, invalid ObjectId, non-existent ID, invalid month, malformed JSON, unknown route).
- **Frontend–Backend Live Integration (Stage 5):** **10/10 PASSED**
  - Initial empty states, inline validation, add income/expenses, edit, delete with Cancel & Confirm, type/category/date filters, immediate dashboard updates, reload persistence, zero console errors, zero failed API requests.
- **Budget Management & Month Filter (Stage 6):** **12/12 PASSED**
  - Unset state, form validation, setting budget, On Track (`70%`), Approaching Limit (`86%`), Budget Exceeded (`110%`), updating budget (`91.67%`), Dashboard budget card sync, reload persistence, and Month filter.
- **Full Application & Responsive QA (Stage 7):** **10/10 PASSED**
  - Combined filters (`Month` + `Type` + `Category`, auto-clearing `Month` ↔ `Date`), `Escape` key closing modals, fresh backend process restart persistence check, desktop (`1440×900`) and mobile (`390×844`) layouts with zero horizontal overflow, clean production build (`vite build`), zero console errors, and zero failed network requests.

---

## Known Limitations

- **Single-user app:** User authentication and multi-user accounts are intentionally out of scope for this assessment.
- **No budget delete endpoint:** Budgets can be created and updated via `PUT /api/budgets/:month`, with no `DELETE /api/budgets/:month` route.
- **Dashboard budget card follows selected month:** After switching months on the Budgets page, the Dashboard budget card reflects that selected month until a page reload (which resets it to the current month).
- **Custom categories allowed on backend:** The backend validates category length (`≤ 50` chars) and non-empty string rather than restricting to a fixed enum; preset categories are provided in the frontend dropdown.
- **No committed automated test runner:** API and browser E2E tests were executed with temporary scripts outside the repository to keep the project clean.
- **No export / recurring transactions:** Features such as CSV/PDF export, recurring expenses, and interactive chart libraries can be added as future enhancements.

---


## Code0 AI Activities

CodeZero AI IDE was used with OpenRouter to assist with the following development activities:

1. Backend Code Review
2. Frontend Code Review
3. Manual Test Case Generation
4. Security Review

The AI-generated suggestions were reviewed against the project implementation. CodeZero was used for analysis and test case generation without directly modifying project files.

Detailed activity documentation is available in [CODE0_ACTIVITIES.md](./CODE0_ACTIVITIES.md).

---

## Author

Developed as a B.Tech CSE MERN stack technical assessment project.
