import { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import pool from "./db";
import {
  convertObjectKeysToSnakeCase,
  convertObjectKeysToCamelCase,
} from "../utils/namingConverter"; // 引入转换函数

export interface DataObject {
  [key: string]: any;
}

// baseDao.ts

/**
 * BaseDAO 类提供了通用的数据库增删改查操作。
 * @template T - DAO 所操作的数据的类型接口。
 */
class BaseDAO<T extends DataObject> {
  protected tableName: string;
  protected pool: Pool;

  constructor(tableName: string) {
    if (!tableName) {
      throw new Error("表名不能为空");
    }
    this.tableName = tableName;
    this.pool = pool;
  }

  /**
   * 插入数据
   * @param {T} data - 要插入的数据对象 (camelCase)
   * @returns {Promise<ResultSetHeader>} 插入结果，包含insertId等信息
   */
  async create(data: T): Promise<ResultSetHeader> {
    const snakeCaseData = convertObjectKeysToSnakeCase(data); // 转换键为 snake_case
    const keys = Object.keys(snakeCaseData);
    const values = Object.values(snakeCaseData);
    const placeholders = keys.map(() => "?").join(", ");
    const sql = `INSERT INTO ${this.tableName} (${keys.join(", ")}) VALUES (${placeholders})`;

    try {
      const [result] = await this.pool.execute(sql, values);
      return result as ResultSetHeader;
    } catch (error) {
      console.error(`Error creating data in ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * 查询所有数据或根据条件查询
   * @param {DataObject} [conditions] - 查询条件对象 (camelCase)，可选
   * @returns {Promise<T[]>} 查询结果数组 (camelCase)
   */
  async find(conditions: DataObject = {}): Promise<T[]> {
    let sql = `SELECT * FROM ${this.tableName}`;
    const values: any[] = [];
    const conditionClauses: string[] = [];

    // 将查询条件键转换为 snake_case
    const snakeCaseConditions =
      convertObjectKeysToSnakeCase<DataObject>(conditions);

    for (const key in snakeCaseConditions) {
      if (Object.prototype.hasOwnProperty.call(snakeCaseConditions, key)) {
        conditionClauses.push(`${key} = ?`);
        values.push(snakeCaseConditions[key]);
      }
    }

    if (conditionClauses.length > 0) {
      sql += ` WHERE ${conditionClauses.join(" AND ")}`;
    }

    try {
      const [rows] = await this.pool.execute(sql, values);
      // 将查询结果的键从 snake_case 转换回 camelCase
      return (rows as RowDataPacket[]).map(
        (row) => convertObjectKeysToCamelCase(row) as T,
      );
    } catch (error) {
      console.error(`Error finding data in ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * 根据ID查询单条数据
   * @param {number | string} id - 要查询的记录ID
   * @returns {Promise<T | null>} 查询到的数据对象 (camelCase)，如果没有找到则返回null
   */
  async findById(id: number | string): Promise<T | null> {
    const sql = `SELECT * FROM ${this.tableName} WHERE id = ? LIMIT 1`;
    try {
      const [rows] = await this.pool.execute(sql, [id]);
      const dataRows = rows as RowDataPacket[];
      if (dataRows[0]) {
        return convertObjectKeysToCamelCase(dataRows[0]) as T; // 转换键为 camelCase
      }
      return null;
    } catch (error) {
      console.error(`Error finding data by ID in ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * 更新数据
   * @param {DataObject} data - 要更新的数据对象 (camelCase)
   * @param {DataObject} conditions - 更新条件对象 (camelCase)
   * @returns {Promise<ResultSetHeader>} 更新结果
   */
  async update(
    data: DataObject,
    conditions: DataObject,
  ): Promise<ResultSetHeader> {
    const setClauses: string[] = [];
    const updateValues: any[] = [];

    // 将更新数据键转换为 snake_case
    const snakeCaseData = convertObjectKeysToSnakeCase<DataObject>(data);
    for (const key in snakeCaseData) {
      if (Object.prototype.hasOwnProperty.call(snakeCaseData, key)) {
        setClauses.push(`${key} = ?`);
        updateValues.push(snakeCaseData[key]);
      }
    }

    const conditionClauses: string[] = [];
    // 将更新条件键转换为 snake_case
    const snakeCaseConditions =
      convertObjectKeysToSnakeCase<DataObject>(conditions);
    for (const key in snakeCaseConditions) {
      if (Object.prototype.hasOwnProperty.call(snakeCaseConditions, key)) {
        conditionClauses.push(`${key} = ?`);
        updateValues.push(snakeCaseConditions[key]);
      }
    }

    if (setClauses.length === 0 || conditionClauses.length === 0) {
      throw new Error("更新操作需要设置更新数据和更新条件");
    }

    const sql = `UPDATE ${this.tableName} SET ${setClauses.join(", ")} WHERE ${conditionClauses.join(" AND ")}`;

    try {
      const [result] = await this.pool.execute(sql, updateValues);
      return result as ResultSetHeader;
    } catch (error) {
      console.error(`Error updating data in ${this.tableName}:`, error);
      throw error;
    }
  }

  /**
   * 删除数据
   * @param {DataObject} conditions - 删除条件对象 (camelCase)
   * @returns {Promise<ResultSetHeader>} 删除结果
   */
  async delete(conditions: DataObject): Promise<ResultSetHeader> {
    const conditionClauses: string[] = [];
    const values: any[] = [];

    // 将删除条件键转换为 snake_case
    const snakeCaseConditions =
      convertObjectKeysToSnakeCase<DataObject>(conditions);

    for (const key in snakeCaseConditions) {
      if (Object.prototype.hasOwnProperty.call(snakeCaseConditions, key)) {
        conditionClauses.push(`${key} = ?`);
        values.push(snakeCaseConditions[key]);
      }
    }

    if (conditionClauses.length === 0) {
      throw new Error("删除操作必须指定删除条件");
    }

    const sql = `DELETE FROM ${this.tableName} WHERE ${conditionClauses.join(" AND ")}`;

    try {
      const [result] = await this.pool.execute(sql, values);
      return result as ResultSetHeader;
    } catch (error) {
      console.error(`Error deleting data from ${this.tableName}:`, error);
      throw error;
    }
  }
}

export default BaseDAO;
