from datetime import date
from flask import Blueprint, jsonify, request
from sqlalchemy import asc, desc
from sqlalchemy.exc import IntegrityError
from app import db
from app.models import Student, Course, Enrollment
from app.validation import validate_student, validate_course, validate_enrollment

api = Blueprint("api", __name__)

def json_body():
    return request.get_json(silent=True)

def paginated_query(query, model, allowed_sort, search_columns=None):
    page = request.args.get("page", default=1, type=int)
    per_page = request.args.get("per_page", default=10, type=int)
    if page < 1 or per_page < 1 or per_page > 100:
        return None, (jsonify({"error": "page must be >= 1 and per_page must be between 1 and 100."}), 400)

    search = request.args.get("search", "").strip()
    if search and search_columns:
        conditions = [column.ilike(f"%{search}%") for column in search_columns]
        from sqlalchemy import or_
        query = query.filter(or_(*conditions))

    sort_by = request.args.get("sort_by", "id")
    order = request.args.get("order", "asc").lower()
    if sort_by not in allowed_sort or order not in {"asc", "desc"}:
        return None, (jsonify({"error": "Invalid sort_by or order value."}), 400)
    sort_column = allowed_sort[sort_by]
    query = query.order_by(asc(sort_column) if order == "asc" else desc(sort_column))

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        "items": pagination.items,
        "pagination": {
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total_items": pagination.total,
            "total_pages": pagination.pages
        }
    }, None

def commit_or_error():
    try:
        db.session.commit()
        return None
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "A record with a unique value already exists, or a related record is invalid."}), 409

# ---------------------------- STUDENTS ----------------------------

@api.get("/students")
def get_students():
    query = Student.query
    department = request.args.get("department")
    if department:
        query = query.filter(Student.department.ilike(f"%{department}%"))
    result, error = paginated_query(
        query, Student,
        {"id": Student.id, "name": Student.name, "email": Student.email, "age": Student.age},
        [Student.name, Student.email, Student.department]
    )
    if error:
        return error
    return jsonify({
        "data": [item.to_dict() for item in result["items"]],
        "pagination": result["pagination"]
    }), 200

@api.post("/students")
def create_student():
    data, error = validate_student(json_body())
    if error:
        return jsonify({"error": error}), 400
    student = Student(**data)
    db.session.add(student)
    error_response = commit_or_error()
    if error_response:
        return error_response
    return jsonify({"message": "Student created successfully.", "data": student.to_dict()}), 201

@api.get("/students/<int:student_id>")
def get_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"error": "Student not found."}), 404
    return jsonify({"data": student.to_dict()}), 200

@api.put("/students/<int:student_id>")
@api.patch("/students/<int:student_id>")
def update_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"error": "Student not found."}), 404
    data, error = validate_student(json_body(), partial=True)
    if error:
        return jsonify({"error": error}), 400
    for key, value in data.items():
        setattr(student, key, value)
    error_response = commit_or_error()
    if error_response:
        return error_response
    return jsonify({"message": "Student updated successfully.", "data": student.to_dict()}), 200

@api.delete("/students/<int:student_id>")
def delete_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"error": "Student not found."}), 404
    db.session.delete(student)
    db.session.commit()
    return jsonify({"message": "Student deleted successfully."}), 200

# ----------------------------- COURSES -----------------------------

@api.get("/courses")
def get_courses():
    query = Course.query
    result, error = paginated_query(
        query, Course,
        {"id": Course.id, "title": Course.title, "code": Course.code, "credits": Course.credits},
        [Course.title, Course.code, Course.description]
    )
    if error:
        return error
    return jsonify({
        "data": [item.to_dict() for item in result["items"]],
        "pagination": result["pagination"]
    }), 200

@api.post("/courses")
def create_course():
    data, error = validate_course(json_body())
    if error:
        return jsonify({"error": error}), 400
    course = Course(**data)
    db.session.add(course)
    error_response = commit_or_error()
    if error_response:
        return error_response
    return jsonify({"message": "Course created successfully.", "data": course.to_dict()}), 201

@api.get("/courses/<int:course_id>")
def get_course(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"error": "Course not found."}), 404
    return jsonify({"data": course.to_dict()}), 200

@api.put("/courses/<int:course_id>")
@api.patch("/courses/<int:course_id>")
def update_course(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"error": "Course not found."}), 404
    data, error = validate_course(json_body(), partial=True)
    if error:
        return jsonify({"error": error}), 400
    for key, value in data.items():
        setattr(course, key, value)
    error_response = commit_or_error()
    if error_response:
        return error_response
    return jsonify({"message": "Course updated successfully.", "data": course.to_dict()}), 200

@api.delete("/courses/<int:course_id>")
def delete_course(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"error": "Course not found."}), 404
    db.session.delete(course)
    db.session.commit()
    return jsonify({"message": "Course deleted successfully."}), 200

# --------------------------- ENROLLMENTS ---------------------------

@api.get("/enrollments")
def get_enrollments():
    query = Enrollment.query.join(Student).join(Course)
    status = request.args.get("status")
    if status:
        if status not in {"active", "completed", "dropped"}:
            return jsonify({"error": "status must be active, completed, or dropped."}), 400
        query = query.filter(Enrollment.status == status)
    student_id = request.args.get("student_id", type=int)
    course_id = request.args.get("course_id", type=int)
    if student_id:
        query = query.filter(Enrollment.student_id == student_id)
    if course_id:
        query = query.filter(Enrollment.course_id == course_id)
    result, error = paginated_query(
        query, Enrollment,
        {"id": Enrollment.id, "enrolled_on": Enrollment.enrolled_on, "status": Enrollment.status},
        [Student.name, Course.title, Course.code]
    )
    if error:
        return error
    return jsonify({
        "data": [item.to_dict() for item in result["items"]],
        "pagination": result["pagination"]
    }), 200

@api.post("/enrollments")
def create_enrollment():
    data, error = validate_enrollment(json_body())
    if error:
        return jsonify({"error": error}), 400
    if not db.session.get(Student, data["student_id"]):
        return jsonify({"error": "Student does not exist."}), 404
    if not db.session.get(Course, data["course_id"]):
        return jsonify({"error": "Course does not exist."}), 404
    if "enrolled_on" in data:
        data["enrolled_on"] = date.fromisoformat(data["enrolled_on"])
    enrollment = Enrollment(**data)
    db.session.add(enrollment)
    error_response = commit_or_error()
    if error_response:
        return error_response
    return jsonify({"message": "Enrollment created successfully.", "data": enrollment.to_dict()}), 201

@api.get("/enrollments/<int:enrollment_id>")
def get_enrollment(enrollment_id):
    enrollment = db.session.get(Enrollment, enrollment_id)
    if not enrollment:
        return jsonify({"error": "Enrollment not found."}), 404
    return jsonify({"data": enrollment.to_dict()}), 200

@api.put("/enrollments/<int:enrollment_id>")
@api.patch("/enrollments/<int:enrollment_id>")
def update_enrollment(enrollment_id):
    enrollment = db.session.get(Enrollment, enrollment_id)
    if not enrollment:
        return jsonify({"error": "Enrollment not found."}), 404
    data, error = validate_enrollment(json_body(), partial=True)
    if error:
        return jsonify({"error": error}), 400
    if "student_id" in data and not db.session.get(Student, data["student_id"]):
        return jsonify({"error": "Student does not exist."}), 404
    if "course_id" in data and not db.session.get(Course, data["course_id"]):
        return jsonify({"error": "Course does not exist."}), 404
    if "enrolled_on" in data:
        data["enrolled_on"] = date.fromisoformat(data["enrolled_on"])
    for key, value in data.items():
        setattr(enrollment, key, value)
    error_response = commit_or_error()
    if error_response:
        return error_response
    return jsonify({"message": "Enrollment updated successfully.", "data": enrollment.to_dict()}), 200

@api.delete("/enrollments/<int:enrollment_id>")
def delete_enrollment(enrollment_id):
    enrollment = db.session.get(Enrollment, enrollment_id)
    if not enrollment:
        return jsonify({"error": "Enrollment not found."}), 404
    db.session.delete(enrollment)
    db.session.commit()
    return jsonify({"message": "Enrollment deleted successfully."}), 200
