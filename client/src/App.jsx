import React, { useEffect, useState } from "react";
import TodoList from "./components/ToDoList";
import "./index.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/todos";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    setLoading(true);
    try {
      const res = await fetch(API);
      const data = await res.json();
      setTodos(data);
    } catch (e) {
      console.error("Error fetching todos:", e);
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const newTodo = await res.json();
      setTodos((prev) => [newTodo, ...prev]);
      setText("");
    } catch (err) {
      console.error("Error adding todo:", err);
    }
  }

  async function toggleTodo(id) {
    try {
      const res = await fetch(`${API}/${id}`, { method: "PUT" });
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      console.error("Error toggling todo:", err);
    }
  }

  async function deleteTodo(id) {
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Error deleting todo:", err);
    }
  }

  return (
    <div className="app-container">
      <h1>✅ MERN Todo</h1>
      <form onSubmit={addTodo} className="todo-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add todo..."
          className="todo-input"
        />
        <button type="submit" className="todo-button">
          Add
        </button>
      </form>

      {loading ? (
        <p className="loading-text">Loading...</p>
      ) : (
        <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
      )}
    </div>
  );
}
