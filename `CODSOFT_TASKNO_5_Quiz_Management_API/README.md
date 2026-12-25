# CODSOFT Internship – Task 5: Quiz Management System API

A Node.js, Express and MongoDB backend for administrators to create and manage quizzes and for participants to take quizzes, receive automatically calculated scores, review attempt history and view performance/leaderboards.

## Features
- JWT authentication; participant self-registration; admin-only quiz and question management.
- MongoDB models for users, quizzes, embedded questions/options, and quiz results.
- Quiz CRUD, question CRUD, publish controls, paginated quiz listing.
- Answer validation, automatic scoring, unanswered-question tracking and optional negative marking.
- Quiz timer validation using the client-provided `startedAt` timestamp (server checks elapsed time on submission).
- Randomized question endpoint that hides correct answers.
- Per-user attempt history, result access control, leaderboard and performance statistics.
- Certificate eligibility response based on configured pass percentage.
- Helmet, CORS configuration, rate limiting, centralized errors and request logging.

## Requirements
- Node.js 18+
- MongoDB 6+ (local or hosted)

## Setup
1. Extract the ZIP and open this folder in a terminal.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure `MONGODB_URI` and a long random `JWT_SECRET`.
4. Start MongoDB.
5. Create the first admin using the one-time bootstrap procedure below.
6. Start the API: `npm run dev` (or `npm start`).

### Create the first administrator
For safety, public registration always creates a `participant`. After registering a normal account, promote the first account manually in your local MongoDB shell:
```js
use codsoft_quiz_api
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```
Do this only for an account you control. Never expose an admin-promotion route in production.

API base URL: `http://localhost:5000/api`
Health check: `GET /api/health`

## Authentication
Register or login to receive a JWT. Send it on protected requests:
`Authorization: Bearer YOUR_TOKEN`

## API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create participant account |
| POST | `/auth/login` | Public | Login |
| GET | `/auth/me` | Authenticated | Current profile |
| GET | `/quizzes` | Authenticated | List published quizzes (admins see all), paginated |
| POST | `/quizzes` | Admin | Create quiz |
| GET | `/quizzes/:id` | Authenticated | Get quiz without correct-answer flags |
| PATCH | `/quizzes/:id` | Admin | Update quiz |
| DELETE | `/quizzes/:id` | Admin | Delete quiz |
| POST | `/quizzes/:id/questions` | Admin | Add question |
| PATCH | `/quizzes/:id/questions/:questionId` | Admin | Update question |
| DELETE | `/quizzes/:id/questions/:questionId` | Admin | Delete question |
| GET | `/quizzes/:id/random?count=5` | Authenticated | Random questions; correct answers hidden |
| POST | `/attempts/:quizId/submit` | Participant/Admin | Submit answers and calculate result |
| GET | `/attempts/history/me` | Authenticated | Current user's attempt history |
| GET | `/attempts/results/:resultId` | Owner/Admin | View one result |
| GET | `/stats/leaderboard?quizId=...&limit=10` | Authenticated | Leaderboard |
| GET | `/stats/performance/me` | Authenticated | Current user's statistics |
| GET | `/stats/performance/:userId` | Admin | Any user's statistics |
| GET | `/stats/certificate/:quizId` | Authenticated | Certificate eligibility |

## Example requests

### Register
```json
{ "name": "Sample User", "email": "user@example.com", "password": "strongpass123" }
```

### Create quiz (admin token)
```json
{
  "title": "Web Basics",
  "description": "A short sample quiz",
  "durationMinutes": 10,
  "negativeMarking": 0.25,
  "passPercentage": 50,
  "isPublished": true
}
```

### Add question (admin token)
```json
{
  "text": "Which language runs in a web browser?",
  "marks": 2,
  "options": [
    { "text": "JavaScript", "isCorrect": true },
    { "text": "Python", "isCorrect": false },
    { "text": "C", "isCorrect": false }
  ]
}
```
Exactly one option must be marked correct. Correctness flags are never returned by participant-facing quiz endpoints.

### Submit answers
```json
{
  "startedAt": "2026-12-25T10:00:00.000Z",
  "answers": [
    { "questionId": "QUESTION_ID", "optionId": "OPTION_ID" }
  ]
}
```
The server validates question/option ownership and duplicate question entries. Omitted questions count as unanswered. `startedAt` is used for elapsed-time validation; a production client should obtain a server-issued attempt start token to prevent client clock manipulation.

## Response and status codes
- `200`: successful read/update
- `201`: created account, quiz, question or result
- `400`: invalid input, malformed answer or expired timer
- `401`: missing/invalid authentication
- `403`: insufficient role or access to another user's result
- `404`: resource not found
- `409`: duplicate email
- `500`: unexpected server error

## Test
Run `npm test`. The included Jest test checks score calculation, negative marking and unanswered questions. Use Postman/Thunder Client to test all routes with participant and admin tokens. A Postman collection can be added/imported based on the endpoint table above.

## Important production notes
This is an internship/demo foundation, not a production-certified assessment platform. Before production use:
- Replace client-supplied `startedAt` with a server-created attempt session and enforce expiry server-side.
- Add attempt idempotency/one-attempt rules if required, plus rate limits per account and audit logs.
- Consider MongoDB transactions for related writes and stricter schema validation for every update.
- Validate ObjectId formats and add pagination limits to all large result sets.
- Use HTTPS, secret management, backups, monitoring and security review.
- Consider storing quiz version snapshots so edits do not affect historical result interpretation.
