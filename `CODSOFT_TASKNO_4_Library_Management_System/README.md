# Library Management REST API — CodSoft Internship Task 4

A backend service for managing a library's catalogue, authors, members and book circulation. Built with Node.js, Express.js and MongoDB/Mongoose.

## Features

- CRUD APIs for books, authors and members.
- Issue and return book workflows.
- Availability count maintained when a book is issued or returned.
- Prevents a member from having duplicate active issues for the same book.
- Prevents issue when there are no available copies or a member is inactive.
- Borrowing history available with member details.
- Search, category/availability filtering and pagination for books; search and pagination for members/authors.
- Loan history filtering and pagination.
- Overdue-day and late-fee calculation.
- Summary and overdue reports.
- Input validation, consistent JSON responses, centralized error handling, Helmet security headers.

## Stack

Node.js 18+, Express.js, MongoDB, Mongoose, express-validator.

## Architecture

```text
src/
├── config/          # MongoDB connection
├── controllers/     # Business logic and request handlers
├── middleware/      # Validation and error handling
├── models/          # Book, Author, Member and Loan schemas
├── routes/          # REST endpoint definitions
├── utils/           # Async handler and pagination helpers
├── validators/      # Request validation rules
├── app.js
└── server.js
```

## Setup

1. Install Node.js 18+ and run MongoDB locally or create a MongoDB Atlas database.
2. Open the project folder in a terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`. Set `MONGODB_URI`, loan period and late-fee settings.
5. Start the server:

   ```bash
   npm run dev
   ```

6. API base URL: `http://localhost:5000`.

Never commit `.env` or database credentials to GitHub.

## API endpoints

### Authors

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/authors` | Add author |
| GET | `/api/authors` | List/search authors with pagination |
| GET | `/api/authors/:id` | Get author |
| PATCH | `/api/authors/:id` | Update author |
| DELETE | `/api/authors/:id` | Delete author (only if no books reference it) |

### Books

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/books` | Add book |
| GET | `/api/books` | Search/filter books with pagination |
| GET | `/api/books/:id` | Get book details |
| PATCH | `/api/books/:id` | Update book |
| DELETE | `/api/books/:id` | Delete book (blocked while issued) |

Book list query examples:

- `/api/books?q=python`
- `/api/books?category=Technology`
- `/api/books?available=true`
- `/api/books?page=2&limit=10`
- `/api/books?q=database&available=true&page=1&limit=5`

### Members

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/members` | Register member |
| GET | `/api/members` | Search/filter members with pagination |
| GET | `/api/members/:id` | Member details and borrowing history |
| PATCH | `/api/members/:id` | Update member |
| DELETE | `/api/members/:id` | Delete member (blocked with active issues) |

Examples: `/api/members?q=alex&page=1&limit=10`, `/api/members?active=true`.

### Book issue and return

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/loans/issue` | Issue a book to a member |
| POST | `/api/loans/:id/return` | Return an issued book |
| GET | `/api/loans` | List borrowing history |

Issue request:

```json
{
  "bookId": "BOOK_MONGODB_ID",
  "memberId": "MEMBER_MONGODB_ID"
}
```

Return request: `POST /api/loans/LOAN_MONGODB_ID/return`.

### Reports

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/reports/summary` | Catalogue, member, issue and late-fee summary |
| GET | `/api/reports/overdue` | Current overdue loans with estimated late fees |

## Rules and configuration

- Default borrowing period: 14 days (`LOAN_PERIOD_DAYS`).
- Default late fee: ₹2 per overdue day (`LATE_FEE_PER_DAY`).
- Currency label: `INR` (`CURRENCY`).
- A member cannot have two active issue records for the same book.
- A book cannot be issued if no copy is available.
- Returning a book calculates overdue days using calendar-day rounding and records the late fee on the loan.
- Late fees are calculated for reporting; this API does not process payments.

## HTTP response codes

- `200` — successful read, update, return or delete.
- `201` — resource created or book issued.
- `400` — invalid input, ID or business rule.
- `404` — requested resource not found.
- `409` — duplicate record, duplicate active issue, unavailable stock or blocked deletion.
- `500` — unexpected server error.

## Testing checklist

Use Postman or curl after starting MongoDB and the API:

1. Create an author.
2. Add a book using the returned author ID.
3. Register a member.
4. Issue the book using its book ID and member ID.
5. Try issuing the same book to the same member again; expect `409`.
6. List books and confirm available copies decreased.
7. View member borrowing history.
8. Return the loan using the loan ID.
9. Confirm availability increased and loan status is `returned`.
10. Check `/api/reports/summary` and `/api/reports/overdue`.

## Important implementation note

The issue flow uses a conditional atomic decrement to prevent the last available copy from being issued twice. For high-concurrency production deployments, use MongoDB transactions on a replica set and enforce a database-level uniqueness strategy for active member/book loans. This educational project does not claim to be production audited.

## Learning outcome

This project demonstrates REST API architecture, schema design and relationships, CRUD operations, circulation workflows, validation, pagination, search, business-rule enforcement, overdue calculations and reporting.
