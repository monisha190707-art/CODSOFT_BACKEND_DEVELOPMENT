import re
from datetime import date

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

def validate_payload(data, required_fields, allowed_fields):
    if not isinstance(data, dict):
        return None, "Request body must be a JSON object."
    unknown = set(data) - set(allowed_fields)
    if unknown:
        return None, f"Unknown field(s): {', '.join(sorted(unknown))}."
    missing = [field for field in required_fields if field not in data]
    if missing:
        return None, f"Missing required field(s): {', '.join(missing)}."
    return data, None

def validate_student(data, partial=False):
    required = [] if partial else ["name", "email", "age", "department"]
    data, error = validate_payload(
        data, required, {"name", "email", "age", "department"}
    )
    if error:
        return None, error
    if "name" in data and (not isinstance(data["name"], str) or not data["name"].strip() or len(data["name"]) > 100):
        return None, "Name must be a non-empty string of at most 100 characters."
    if "email" in data and (not isinstance(data["email"], str) or not EMAIL_RE.match(data["email"])):
        return None, "A valid email address is required."
    if "age" in data and (type(data["age"]) is not int or not 1 <= data["age"] <= 120):
        return None, "Age must be an integer between 1 and 120."
    if "department" in data and (not isinstance(data["department"], str) or not data["department"].strip() or len(data["department"]) > 100):
        return None, "Department must be a non-empty string of at most 100 characters."
    return data, None

def validate_course(data, partial=False):
    required = [] if partial else ["title", "code", "credits"]
    data, error = validate_payload(
        data, required, {"title", "code", "description", "credits"}
    )
    if error:
        return None, error
    if "title" in data and (not isinstance(data["title"], str) or not data["title"].strip() or len(data["title"]) > 120):
        return None, "Title must be a non-empty string of at most 120 characters."
    if "code" in data and (not isinstance(data["code"], str) or not data["code"].strip() or len(data["code"]) > 20):
        return None, "Course code must be a non-empty string of at most 20 characters."
    if "description" in data and data["description"] is not None and not isinstance(data["description"], str):
        return None, "Description must be a string or null."
    if "credits" in data and (type(data["credits"]) is not int or not 1 <= data["credits"] <= 10):
        return None, "Credits must be an integer between 1 and 10."
    return data, None

def validate_enrollment(data, partial=False):
    required = [] if partial else ["student_id", "course_id"]
    data, error = validate_payload(
        data, required, {"student_id", "course_id", "status", "enrolled_on"}
    )
    if error:
        return None, error
    for field in ("student_id", "course_id"):
        if field in data and (type(data[field]) is not int or data[field] < 1):
            return None, f"{field} must be a positive integer."
    if "status" in data and data["status"] not in {"active", "completed", "dropped"}:
        return None, "Status must be active, completed, or dropped."
    if "enrolled_on" in data:
        try:
            date.fromisoformat(data["enrolled_on"])
        except (TypeError, ValueError):
            return None, "enrolled_on must use YYYY-MM-DD format."
    return data, None
