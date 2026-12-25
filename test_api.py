import pytest
from app import create_app, db

@pytest.fixture()
def client():
    app = create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite://",
    })
    with app.test_client() as client:
        with app.app_context():
            db.drop_all()
            db.create_all()
        yield client
        with app.app_context():
            db.session.remove()
            db.drop_all()

def test_student_crud_and_validation(client):
    response = client.post("/api/students", json={
        "name": "Anu", "email": "anu@example.com", "age": 20,
        "department": "Computer Science"
    })
    assert response.status_code == 201
    student_id = response.get_json()["data"]["id"]

    assert client.get(f"/api/students/{student_id}").status_code == 200
    assert client.patch(f"/api/students/{student_id}", json={"age": 21}).status_code == 200
    assert client.delete(f"/api/students/{student_id}").status_code == 200

    invalid = client.post("/api/students", json={"name": "Bad", "email": "wrong"})
    assert invalid.status_code == 400

def test_course_and_enrollment_flow(client):
    student = client.post("/api/students", json={
        "name": "Ravi", "email": "ravi@example.com", "age": 21,
        "department": "IT"
    }).get_json()["data"]
    course = client.post("/api/courses", json={
        "title": "Python Basics", "code": "PY101", "credits": 3
    }).get_json()["data"]

    enrollment = client.post("/api/enrollments", json={
        "student_id": student["id"], "course_id": course["id"]
    })
    assert enrollment.status_code == 201
    enrollment_id = enrollment.get_json()["data"]["id"]

    assert client.get("/api/enrollments?status=active&page=1&per_page=5").status_code == 200
    assert client.patch(f"/api/enrollments/{enrollment_id}", json={"status": "completed"}).status_code == 200
    assert client.delete(f"/api/enrollments/{enrollment_id}").status_code == 200

def test_pagination_and_search(client):
    client.post("/api/students", json={
        "name": "Meena", "email": "meena@example.com", "age": 19,
        "department": "Computer Science"
    })
    response = client.get("/api/students?search=Meena&page=1&per_page=5&sort_by=name&order=asc")
    assert response.status_code == 200
    assert response.get_json()["pagination"]["total_items"] == 1
