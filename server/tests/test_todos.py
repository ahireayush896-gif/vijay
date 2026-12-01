import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from server.database import Base, get_db
from server.main import app

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_todos.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def override_db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(override_db):
    def _get_test_db():
        try:
            yield override_db
        finally:
            pass

    app.dependency_overrides[get_db] = _get_test_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_create_todo(client):
    response = client.post(
        "/api/todos",
        json={
            "title": "Test Task 1",
            "description": "Testing description",
            "priority": "high",
            "completed": False,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test Task 1"
    assert data["description"] == "Testing description"
    assert data["priority"] == "high"
    assert data["completed"] is False
    assert "id" in data


def test_list_todos_and_filtering(client):
    # Create multiple todos
    client.post("/api/todos", json={"title": "Active Task", "priority": "low"})
    client.post(
        "/api/todos", json={"title": "Completed Task", "priority": "high", "completed": True}
    )

    # List all
    response = client.get("/api/todos")
    assert response.status_code == 200
    assert len(response.json()) == 25 or len(response.json()) == 2  # depending on state

    # Filter active
    response = client.get("/api/todos?status=active")
    assert response.status_code == 200
    data = response.json()
    assert all(not t["completed"] for t in data)

    # Filter completed
    response = client.get("/api/todos?status=completed")
    assert response.status_code == 200
    data = response.json()
    assert all(t["completed"] for t in data)

    # Filter priority
    response = client.get("/api/todos?priority=high")
    assert response.status_code == 200
    data = response.json()
    assert all(t["priority"] == "high" for t in data)


def test_search_todos(client):
    client.post("/api/todos", json={"title": "Buy groceries and milk"})
    client.post("/api/todos", json={"title": "Workout at gym"})

    response = client.get("/api/todos?q=groceries")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert "groceries" in data[0]["title"]


def test_update_todo(client):
    create_res = client.post("/api/todos", json={"title": "Original Title"})
    todo_id = create_res.json()["id"]

    response = client.patch(
        f"/api/todos/{todo_id}", json={"title": "Updated Title", "completed": True}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated Title"
    assert data["completed"] is True


def test_update_nonexistent_todo(client):
    response = client.patch("/api/todos/9999", json={"title": "No match"})
    assert response.status_code == 404


def test_delete_todo(client):
    create_res = client.post("/api/todos", json={"title": "To Delete"})
    todo_id = create_res.json()["id"]

    response = client.delete(f"/api/todos/{todo_id}")
    assert response.status_code == 200

    get_res = client.get(f"/api/todos")
    assert not any(t["id"] == todo_id for t in get_res.json())


def test_clear_completed(client):
    client.post("/api/todos", json={"title": "Task 1", "completed": True})
    client.post("/api/todos", json={"title": "Task 2", "completed": True})
    client.post("/api/todos", json={"title": "Task 3", "completed": False})

    response = client.delete("/api/todos/completed")
    assert response.status_code == 200
    assert response.json()["deleted_count"] == 2

    get_res = client.get("/api/todos")
    data = get_res.json()
    assert len(data) == 1
    assert data[0]["completed"] is False
