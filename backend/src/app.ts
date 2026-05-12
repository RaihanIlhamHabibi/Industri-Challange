import cors from "cors";
import express from "express";
import morgan from "morgan";
import { Op } from "sequelize";
import { Category } from "./models/Category";
import { Todo } from "./models/Todo";
import { categorySchema, todoSchema } from "./validators";

export const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/api/categories", async (_req, res) => {
  const data = await Category.findAll({ order: [["id", "ASC"]] });
  res.json({ data });
});

app.post("/api/categories", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  try {
    const data = await Category.create(parsed.data);
    res.status(201).json(data);
  } catch {
    res.status(409).json({ error: "Category name already exists" });
  }
});

app.put("/api/categories/:id", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const category = await Category.findByPk(Number(req.params.id));
  if (!category) return res.status(404).json({ error: "Category not found" });
  await category.update(parsed.data);
  res.json(category);
});

app.delete("/api/categories/:id", async (req, res) => {
  const deleted = await Category.destroy({ where: { id: Number(req.params.id) } });
  if (!deleted) return res.status(404).json({ error: "Category not found" });
  res.status(204).send();
});

app.get("/api/todos", async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(20, Math.max(1, Number(req.query.limit ?? 10)));
  const offset = (page - 1) * limit;
  const search = String(req.query.search ?? "").trim();

  const where = search ? { title: { [Op.iLike]: `%${search}%` } } : {};
  const { rows, count } = await Todo.findAndCountAll({
    where,
    include: [{ model: Category, as: "category" }],
    order: [["id", "DESC"]],
    limit,
    offset,
  });

  res.json({
    data: rows,
    pagination: {
      current_page: page,
      per_page: limit,
      total: count,
      total_pages: Math.ceil(count / limit) || 1,
    },
  });
});

app.get("/api/todos/:id", async (req, res) => {
  const todo = await Todo.findByPk(Number(req.params.id), { include: [{ model: Category, as: "category" }] });
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  res.json(todo);
});

app.post("/api/todos", async (req, res) => {
  const parsed = todoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const data = { ...parsed.data, due_date: parsed.data.due_date ? new Date(parsed.data.due_date) : null };
  const todo = await Todo.create(data);
  res.status(201).json(todo);
});

app.put("/api/todos/:id", async (req, res) => {
  const parsed = todoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const todo = await Todo.findByPk(Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  await todo.update({ ...parsed.data, due_date: parsed.data.due_date ? new Date(parsed.data.due_date) : null });
  res.json(todo);
});

app.patch("/api/todos/:id/complete", async (req, res) => {
  const todo = await Todo.findByPk(Number(req.params.id));
  if (!todo) return res.status(404).json({ error: "Todo not found" });
  await todo.update({ completed: !todo.completed });
  res.json(todo);
});

app.delete("/api/todos/:id", async (req, res) => {
  const deleted = await Todo.destroy({ where: { id: Number(req.params.id) } });
  if (!deleted) return res.status(404).json({ error: "Todo not found" });
  res.status(204).send();
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ error: "Internal Server Error", detail: err.message });
});

