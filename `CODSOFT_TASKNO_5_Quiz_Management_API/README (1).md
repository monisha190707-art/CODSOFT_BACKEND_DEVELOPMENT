# API testing with Postman

1. Start the server and create a participant using `POST {{baseUrl}}/auth/register`.
2. Login using `POST {{baseUrl}}/auth/login`; copy the returned token.
3. Set collection variable `token` and add `Authorization: Bearer {{token}}` to protected requests.
4. Promote a controlled local account to admin using the README bootstrap step, then login again.
5. As admin, create a quiz, add questions, and publish it.
6. As participant, list quizzes, get a quiz, submit answers, then test history, result, leaderboard, performance and certificate eligibility.

Suggested collection variable:
- `baseUrl` = `http://localhost:5000/api`
- `token` = JWT returned by login
- `quizId`, `questionId`, `optionId`, `resultId` = IDs returned by API calls

Check expected status codes in the main README. Never commit real tokens or `.env` values.
