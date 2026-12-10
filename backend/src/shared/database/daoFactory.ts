// daoFactory.ts
import BaseDAO, { DataObject } from "./baseDao";

/**
 * DAO 工厂函数，用于创建特定表的 DAO 实例。
 * @template T - DAO 所操作的数据的类型接口。
 * @param {string} tableName - 要操作的表名。
 * @returns {BaseDAO<T>} 针对指定表的 BaseDAO 实例。
 */
function createDao<T extends DataObject>(tableName: string): BaseDAO<T> {
  return new BaseDAO<T>(tableName);
}

export default createDao;
