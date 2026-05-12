import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../db/sequelize";

export interface CategoryAttributes {
  id: number;
  name: string;
  color: string;
  created_at?: Date;
}

type CategoryCreationAttributes = Optional<CategoryAttributes, "id" | "created_at">;

export class Category extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  declare id: number;
  declare name: string;
  declare color: string;
  declare created_at: Date;
}

Category.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    color: { type: DataTypes.STRING(7), allowNull: false, defaultValue: "#3B82F6" },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: "categories", timestamps: false }
);

