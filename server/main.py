from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from server.database import engine, Base, get_db
from server.models import Todo
from server.schemas import TodoCreate, TodoUpdate, TodoResponse

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="To-Do API", version="1.0.0")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@get_db
def get_db_override():
    pass


@app.get("/api/todos", response_model=List[TodoResponse])
def list_todos(
    status: Optional[str] = Query("all", regex="^(all|active|completed)$"),
    priority: Optional[str] = Query(None, regex="^(low|medium|high)$"),
    q: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Todo)

    # Filter by status
    if status == "active":
        query = query.filter(Todo.completed == False)
    elif status == "completed":
        query = query.filter(Todo.completed == True)

    # Filter by priority
    if priority:
        query = query.filter(Todo.priority == priority.lower())

    # Filter by search query (title or description)
    if q:
        search_term = f"%{q.strip()}%"
        query = query.filter(
            (Todo.title.ilike(search_term)) | (Todo.description.ilike(search_term))
        )

    todos = query.order_by(Todo.created_at.desc()).all()
    return todos


@app.post("/api/todos", response_model=TodoResponse, status_code=status.HTTP_201_CREATED)
def create_todo(todo_in: TodoCreate, db: Session = Depends(get_db)):
    db_todo = Todo(
        title=todo_in.title.strip(),
        description=todo_in.description.strip() if todo_in.description else None,
        priority=todo_in.priority,
        due_date=todo_in.due_date,
        completed=todo_in.completed,
    )
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo


@app.patch("/api/todos/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: int, todo_in: TodoUpdate, db: Session = Depends(get_db)):
    db_todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo not found")

    update_data = todo_in.dict(exclude_unset=True)
    if "title" in update_data and update_data["title"] is not None:
        update_data["title"] = update_data["title"].strip()
    if "description" in update_data and update_data["description"] is not None:
        update_data["description"] = update_data["description"].strip()

    for key, value in update_data.items():
        setattr(db_todo, key, value)

    db_todo.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_todo)
    return db_todo


@app.delete("/api/todos/completed", status_code=status.HTTP_200_OK)
def clear_completed_todos(db: Session = Depends(get_db)):
    completed_todos = db.query(Todo).filter(Todo.completed == True).all()
    count = len(completed_todos)
    for todo in completed_todos:
        db.delete(todo)
    db.commit()
    return {"message": f"Deleted {count} completed todos", "deleted_count": count}


@app.delete("/api/todos/{todo_id}", status_code=status.HTTP_200_OK)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    db_todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    db.delete(db_todo)
    db.commit()
    return {"message": "Todo deleted successfully", "id": todo_id}
