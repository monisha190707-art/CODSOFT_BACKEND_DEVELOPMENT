# CodSoft Task 2 – Contact Management REST API

**Intern:** MONISHA A | **Organization:** CodSoft | **Role:** Backend Development

## Description
A secure educational REST API built with Express.js and SQLite. Authenticated users can manage their own personal and professional contacts.

## Features
- Register/login with bcrypt password hashing and JWT authentication.
- Add, retrieve, update and delete contacts.
- Contact fields: name, email, phone, address and company.
- Search by name, email or phone (`q`).
- Sorting (`sortBy`, `order`) and pagination (`page`, `limit`, maximum 100).
- Zod input validation and per-user duplicate email/phone prevention.
- Owner-scoped data access, meaningful errors, Helmet headers and rate limiting.

## Setup
1. Install Node.js 18+.
2. Copy `.env.example` to `.env`.
3. Set `JWT_SECRET` to a random secret of at least 32 characters.
4. Run `npm install`.
5. Run `npm start`.
6. Health check: `GET http://localhost:3000/api/health`.

## Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/contacts` | Create contact |
| GET | `/api/contacts` | List/search/sort/page |
| GET | `/api/contacts/:id` | Retrieve one |
| PUT | `/api/contacts/:id` | Update |
| DELETE | `/api/contacts/:id` | Delete |

Contact routes require `Authorization: Bearer YOUR_TOKEN`.

Register/login JSON:
```json
{"name":"Monisha","email":"monisha@example.com","password":"StrongPass123"}
```
Contact JSON:
```json
{"name":"Asha Kumar","email":"asha@example.com","phone":"+91-9876543210","address":"Chennai, Tamil Nadu","company":"Example Technologies"}
```
Query examples:
- `/api/contacts?q=asha`
- `/api/contacts?q=9876&sortBy=name&order=asc`
- `/api/contacts?page=2&limit=5&sortBy=updated_at&order=desc`

Allowed sortBy: `name`, `email`, `phone`, `created_at`, `updated_at`. Order: `asc` or `desc`.

## Test checklist
Register/login; create a contact; retrieve/list; search by all three searchable fields; test sorting and pagination; update/delete; attempt duplicate email/phone; test invalid input; test missing token and cross-user access. Record actual responses/screenshots before marking tests passed.

## Project structure
`src/app.js`, `src/server.js`, `src/db/database.js`, `src/middleware/`, `src/routes/`, `docs/`.

## Security note
This is an internship learning project, not production-ready. Use HTTPS, keep `.env` private, and never commit real contact information. Add automated tests, password recovery and operational monitoring before production use.

**MONISHA A** – Backend Development Intern, CodSoft
