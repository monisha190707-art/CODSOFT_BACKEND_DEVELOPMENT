# Task Management REST API — CodSoft Internship Task 3

A backend service for a task management application built with **Node.js, Express, MongoDB, Mongoose and JWT**. It supports authenticated users, task CRUD operations, completion status, filtering, due dates, priorities and categories.

## Features

- Create an account and log in using JWT authentication.
- Create, view, update and delete tasks.
- Mark tasks as `pending` or `completed`.
- Filter by `status`, `priority` and `category`.
- Optional due date, priority and category fields.
- Password hashing with bcrypt.
- User-specific task access: users can only access their own tasks.
- Request validation, centralized error handling, Helmet security headers and API rate limiting.
- Swagger API documentation at `/api-docs`.

## Technology stack

- Node.js 18+
- Express.js
- MongoDB and Mongoose
- JSON Web Token (JWT)
- bcryptjs
- express-validator
- Swagger UI / OpenAPI

## Project structure

```text
task-management-api/
├── src/
│   ├── config/           # Database and Swagger configuration
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Authentication, validation and errors
│   ├── models/           # User and Task database models
│   ├── routes/           # API route definitions
│   ├── validators/       # Input validation rules
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup and run

1. Install **Node.js 18+** and start a local MongoDB server, or create a MongoDB Atlas database.
2. Extract this project and open its folder in a terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` and set `MONGODB_URI` and a long, random `JWT_SECRET`.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:5000/api-docs` for interactive Swagger documentation.

Do not commit `.env` or share your JWT secret. `.env` is excluded by `.gitignore`.

## API reference

All task endpoints require this header after login:

```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | 201 |
| POST | `/api/auth/login` | Login and get token | 200 |
| POST | `/api/tasks` | Create a task | 201 |
| GET | `/api/tasks` | Get all own tasks | 200 |
| GET | `/api/tasks/:id` | Get one own task | 200 |
| PATCH | `/api/tasks/:id` | Update a task | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 200 |

### Register

`POST /api/auth/register`

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "securePass123"
}
```

### Login

`POST /api/auth/login`

```json
{
  "email": "alex@example.com",
  "password": "securePass123"
}
```

Copy the returned `token` and use it as a Bearer token for task requests.

### Create task

`POST /api/tasks`

```json
{
  "title": "Complete internship task",
  "description": "Build and document the task management API",
  "status": "pending",
  "priority": "high",
  "category": "Internship",
  "dueDate": "2027-01-15T00:00:00.000Z"
}
```

### Filter tasks

- `GET /api/tasks?status=pending`
- `GET /api/tasks?status=completed`
- `GET /api/tasks?priority=high`
- `GET /api/tasks?category=Internship`
- Filters can be combined: `/api/tasks?status=pending&priority=high`

### Update / complete a task

`PATCH /api/tasks/TASK_ID`

```json
{
  "status": "completed"
}
```

Set status to `pending` to move it back to pending.

### Delete a task

`DELETE /api/tasks/TASK_ID`

## HTTP status codes

- `200 OK` — successful retrieval, update, login or deletion.
- `201 Created` — account or task created.
- `400 Bad Request` — invalid input or malformed ID.
- `401 Unauthorized` — missing, invalid or expired JWT.
- `404 Not Found` — route or user's task does not exist.
- `409 Conflict` — email is already registered.
- `500 Internal Server Error` — unexpected server error.

## Postman testing

You can test the endpoints in Postman using the API table above. First register and log in. Copy the token from the login response, then select **Authorization → Bearer Token** for every task request. Use `http://localhost:5000` as the base URL.

## Before submission

- Run `npm install` and confirm the app connects to your MongoDB database.
- Test registration, login, create, list, filter, update, completion and delete in Postman or Swagger.
- Add screenshots of successful API responses to your internship report if requested.
- Push the source code to a GitHub repository you own. Suggested repository name: `codsoft-task-management-api`.

## Learning outcome

This project demonstrates practical backend development: REST API design, Express routing and controllers, MongoDB data modeling, JWT authentication, password hashing, request validation, error handling, filtering, and API documentation.
