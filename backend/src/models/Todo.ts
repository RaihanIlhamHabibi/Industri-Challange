import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../db/sequelize";
import { Category } from "./Category";

export type Priority = "high" | "medium" | "low";

export interface TodoAttributes {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  category_id: number | null;
  priority: Priority;
  due_date: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

type TodoCreationAttributes = Optional<TodoAttributes, "id" | "description" | "completed" | "category_id" | "priority" | "due_date" | "created_at" | "updated_at">;

export class Todo extends Model<TodoAttributes, TodoCreationAttributes> implements TodoAttributes {
  declare id: number;
  declare title: string;
  declare description: string | null;
  declare completed: boolean;
  declare category_id: number | null;
  declare priority: Priority;
  declare due_date: Date | null;
  declare created_at: Date;
  declare updated_at: Date;
}

Todo.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "categories", key: "id" },
      onDelete: "SET NULL",
    },
    priority: { type: DataTypes.ENUM("high", "medium", "low"), allowNull: false, defaultValue: "medium" },
    due_date: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: "todos", timestamps: false }
);

Todo.belongsTo(Category, { foreignKey: "category_id", as: "category" });
Category.hasMany(Todo, { foreignKey: "category_id", as: "todos" });

