

// server/routes/todos.js
const express = require("express");
const { body, param, validationResult } = require("express-validator");
const router = express.Router();
const Todo = require("../models/Todo");

// helper to return validation errors
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // attach status for centralized handler if desired
    const err = new Error("Validation failed");
    err.status = 400;
    err.details = errors.array();
    return next(err);
  }
  next();
}

// GET /api/todos - list all
router.get("/", async (req, res, next) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    next(err);
  }
});

// POST /api/todos - create
router.post(
  "/",
  body("text")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Text is required and must be a string"),
  validate,
  async (req, res, next) => {
    try {
      const { text } = req.body;
      const todo = new Todo({ text: text.trim() });
      await todo.save();
      res.status(201).json(todo);
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/todos/:id - toggle complete
router.put(
  "/:id",
  param("id").isMongoId().withMessage("Invalid todo id"),
  validate,
  async (req, res, next) => {
    try {
      const todo = await Todo.findById(req.params.id);
      if (!todo) {
        const err = new Error("Todo not found");
        err.status = 404;
        throw err;
      }
      todo.completed = !todo.completed;
      await todo.save();
      res.json(todo);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/todos/:id
router.delete(
  "/:id",
  param("id").isMongoId().withMessage("Invalid todo id"),
  validate,
  async (req, res, next) => {
    try {
      const todo = await Todo.findByIdAndDelete(req.params.id);
      if (!todo) {
        const err = new Error("Todo not found");
        err.status = 404;
        throw err;
      }
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
