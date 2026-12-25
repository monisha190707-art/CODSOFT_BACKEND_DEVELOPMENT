# Student Record Management API

A backend REST API built with **Python, Flask, and SQLite** to manage students, courses, and student-course enrollments. It demonstrates relational database design, CRUD operations, request validation, searching, filtering, sorting, pagination, and HTTP status handling.

## Features

- Student, Course, and Enrollment relational models.
- Full CRUD operations for all three resources.
- Input validation before saving data.
- Unique student email and course code.
- Prevents duplicate enrollment of the same student in the same course.
- Search, filtering, sorting, and pagination.
- Consistent JSON responses and meaningful HTTP status codes.
- SQLite database is created automatically on first run.
- Basic automated API tests using pytest.

## Technology Stack

- Python 3.10+
- Flask
- Flask-SQLAlchemy
- SQLite
- Pytest

## Project Structure

```text
Student_Record_Management_API/
├── app/
│   ├── __init__.py
│   ├── models.py
│   ├── routes.py
│   └── validation.py
├── tests/
│   └── test_api.py
├── requirements.txt
├── run.py
└── README.md
```

## Setup and Run

1. Install Python 3.10 or later.
2. Open this project folder in VS Code.
3. Create and activate a virtual environment (recommended):

   **Windows**
   ```bash
   python -m venv venv
   venv\\Scripts\\activate
   ```

   **macOS/Linux**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

4. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

5. Start the server:

   ```bash
   python run.py
   ```

6. Open `http://127.0.0.1:5000/`. The API base URL is `http://127.0.0.1:5000/api`.

The SQLite database file is generated automatically when the application starts.

## API Endpoints

### Students

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/students` | Create a student |
| GET | `/api/students` | List students |
| GET | `/api/students/<id>` | Get one student |
| PUT/PATCH | `/api/students/<id>` | Update a student |
| DELETE | `/api/students/<id>` | Delete a student |

### Courses

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/courses` | Create a course |
| GET | `/api/courses` | List courses |
| GET | `/api/courses/<id>` | Get one course |
| PUT/PATCH | `/api/courses/<id>` | Update a course |
| DELETE | `/api/courses/<id>` | Delete a course |

### Enrollments

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/enrollments` | Enroll a student in a course |
| GET | `/api/enrollments` | List enrollments |
| GET | `/api/enrollments/<id>` | Get one enrollment |
| PUT/PATCH | `/api/enrollments/<id>` | Update an enrollment |
| DELETE | `/api/enrollments/<id>` | Delete an enrollment |

## Example Request Bodies

### Create Student — `POST /api/students`

```json
{
  "name": "Monisha",
  "email": "monisha@example.com",
  "age": 20,
  "department": "Computer Science"
}
```

### Create Course — `POST /api/courses`

```json
{
  "title": "Python Programming",
  "code": "PY101",
  "description": "Introduction to Python programming",
  "credits": 3
}
```

### Create Enrollment — `POST /api/enrollments`

Use existing student and course IDs returned by their create requests.

```json
{
  "student_id": 1,
  "course_id": 1,
  "status": "active"
}
```

## Search, Filter, Sort, and Pagination

List endpoints support query parameters.

- `search`: searches relevant text fields.
- `page`: page number; default is `1`.
- `per_page`: records per page; default is `10`, maximum is `100`.
- `sort_by`: allowed field for sorting.
- `order`: `asc` or `desc`.

Examples:

```text
GET /api/students?search=Monisha
GET /api/students?department=Computer%20Science
GET /api/students?page=1&per_page=5&sort_by=name&order=asc
GET /api/courses?search=Python&sort_by=title&order=desc
GET /api/enrollments?student_id=1&status=active&page=1
```

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid input or query parameter |
| 404 | Resource or related record not found |
| 409 | Duplicate unique value or conflicting record |
| 500 | Unexpected server error |

## Run Tests

```bash
pytest -v
```

## Database Relationship

- One Student can have many Enrollments.
- One Course can have many Enrollments.
- Each Enrollment connects one Student with one Course.
- A unique constraint prevents the same student from enrolling in the same course twice.

## Notes

This is an internship-level learning project intended for local demonstration. It does not include authentication, role-based access control, production deployment, or database migrations. Add these before using it in a real institutional environment.
