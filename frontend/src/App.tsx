import { Button, Col, Form, Input, Modal, Popconfirm, Row, Select, Space, Table, Tag, Typography, message } from "antd";
import { useMemo, useState } from "react";
import dayjs from "dayjs";
import "./App.css";
import { api } from "./api";
import { useTodoContext } from "./TodoContext";
import type { Todo } from "./types";

const priorityColor: Record<string, string> = { high: "red", medium: "gold", low: "green" };

function App() {
  const { todos, categories, loading, search, setSearch, page, setPage, pagination, fetchTodos, fetchCategories } = useTodoContext();
  const [todoOpen, setTodoOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [form] = Form.useForm();
  const [categoryForm] = Form.useForm();

  const categoryOptions = useMemo(() => categories.map((c) => ({ label: c.name, value: c.id })), [categories]);

  async function submitTodo() {
    const values = await form.validateFields();
    if (editing) await api.put(`/todos/${editing.id}`, values);
    else await api.post("/todos", values);
    message.success("Todo saved");
    setTodoOpen(false);
    setEditing(null);
    form.resetFields();
    await fetchTodos();
  }

  async function removeTodo(id: number) {
    await api.delete(`/todos/${id}`);
    message.success("Todo deleted");
    await fetchTodos();
  }

  async function toggleComplete(id: number) {
    await api.patch(`/todos/${id}/complete`);
    await fetchTodos();
  }

  async function submitCategory() {
    const values = await categoryForm.validateFields();
    await api.post("/categories", values);
    categoryForm.resetFields();
    await fetchCategories();
    message.success("Category created");
  }

  return (
    <div className="container">
      <Row justify="space-between" align="middle" gutter={[12, 12]}>
        <Col><Typography.Title level={3}>Industrix Todo App</Typography.Title></Col>
        <Col><Space><Button onClick={() => setCategoryOpen(true)}>Manage Categories</Button><Button type="primary" onClick={() => setTodoOpen(true)}>Add Todo</Button></Space></Col>
      </Row>

      <Input.Search placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} onSearch={() => fetchTodos()} />

      <Table
        rowKey="id"
        loading={loading}
        dataSource={todos}
        pagination={{ current: page, pageSize: 10, total: pagination.total, onChange: (p) => setPage(p) }}
        scroll={{ x: 900 }}
        columns={[
          { title: "Title", dataIndex: "title", key: "title" },
          { title: "Description", dataIndex: "description", key: "description", render: (v: string | null) => v ?? "-" },
          { title: "Category", key: "category", render: (_, r) => r.category ? <Tag color={r.category.color}>{r.category.name}</Tag> : "-" },
          { title: "Priority", dataIndex: "priority", key: "priority", render: (p: string) => <Tag color={priorityColor[p]}>{p}</Tag> },
          { title: "Due Date", dataIndex: "due_date", key: "due_date", render: (d: string | null) => d ? dayjs(d).format("YYYY-MM-DD") : "-" },
          { title: "Status", dataIndex: "completed", key: "completed", render: (c: boolean) => c ? <Tag color="green">Done</Tag> : <Tag>Pending</Tag> },
          {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
              <Space>
                <Button size="small" onClick={() => toggleComplete(record.id)}>{record.completed ? "Undo" : "Complete"}</Button>
                <Button size="small" onClick={() => { setEditing(record); form.setFieldsValue({ ...record, due_date: record.due_date ?? undefined }); setTodoOpen(true); }}>Edit</Button>
                <Popconfirm title="Delete this todo?" onConfirm={() => removeTodo(record.id)}><Button size="small" danger>Delete</Button></Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal open={todoOpen} title={editing ? "Edit Todo" : "Create Todo"} onOk={submitTodo} onCancel={() => { setTodoOpen(false); setEditing(null); form.resetFields(); }}>
        <Form layout="vertical" form={form}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="category_id" label="Category"><Select allowClear options={categoryOptions} /></Form.Item>
          <Form.Item name="priority" label="Priority" initialValue="medium"><Select options={[{ value: "high" }, { value: "medium" }, { value: "low" }]} /></Form.Item>
          <Form.Item name="due_date" label="Due Date (ISO format)"><Input placeholder="2026-05-20T23:59:59Z" /></Form.Item>
        </Form>
      </Modal>

      <Modal open={categoryOpen} title="Categories" footer={null} onCancel={() => setCategoryOpen(false)}>
        <Form form={categoryForm} layout="vertical" onFinish={submitCategory}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="color" label="Color Hex" initialValue="#3B82F6" rules={[{ required: true }]}><Input /></Form.Item>
          <Button type="primary" htmlType="submit">Create</Button>
        </Form>
        <div style={{ marginTop: 16 }}>
          {categories.map((c) => <Tag key={c.id} color={c.color}>{c.name}</Tag>)}
        </div>
      </Modal>
    </div>
  );
}

export default App;
