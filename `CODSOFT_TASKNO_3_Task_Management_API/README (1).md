# Postman quick test

Set `baseUrl` to `http://localhost:5000`.

1. `POST {{baseUrl}}/api/auth/register` — create account.
2. `POST {{baseUrl}}/api/auth/login` — copy `token` from response.
3. For each `/api/tasks` request, set Authorization type to **Bearer Token** and paste the token.
4. `POST {{baseUrl}}/api/tasks` — create a task.
5. `GET {{baseUrl}}/api/tasks?status=pending` — filter pending tasks.
6. `PATCH {{baseUrl}}/api/tasks/TASK_ID` with `{"status":"completed"}`.
7. `GET {{baseUrl}}/api/tasks/TASK_ID` — retrieve task.
8. `DELETE {{baseUrl}}/api/tasks/TASK_ID` — delete task.

All request bodies should use JSON.
