# Postman test sequence

Base URL: `http://localhost:5000`

1. `POST /api/authors` with `{"name":"A. Example","biography":"Sample author"}`.
2. `POST /api/books` with `{"title":"Learning Node.js","isbn":"9780000000001","author":"AUTHOR_ID","category":"Technology","totalCopies":2}`.
3. `POST /api/members` with `{"name":"Sample Member","email":"member@example.com","membershipNumber":"LIB-001"}`.
4. `POST /api/loans/issue` with `{"bookId":"BOOK_ID","memberId":"MEMBER_ID"}`.
5. Repeat step 4 for the same member and book; expect HTTP 409.
6. `GET /api/books?available=true&page=1&limit=10`.
7. `GET /api/members/MEMBER_ID` to view borrowing history.
8. `POST /api/loans/LOAN_ID/return`.
9. `GET /api/reports/summary` and `GET /api/reports/overdue`.

Send `Content-Type: application/json` with JSON request bodies.
