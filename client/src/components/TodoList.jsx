import React from "react";

export default function TodoList({ todos, onToggle, onDelete }) {
  if (!todos.length) {
    return <p className="empty-text">No todos yet! 🎉</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li
          key={todo._id}
          className={`todo-item ${todo.completed ? "completed" : ""}`}
        >
          <span className="todo-text" onClick={() => onToggle(todo._id)}>
            {todo.text}
          </span>
          <button className="delete-btn" onClick={() => onDelete(todo._id)}>
            ❌
          </button>
        </li>
      ))}
    </ul>
  );
}
