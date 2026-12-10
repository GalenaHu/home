import mysql, { PoolConnection, QueryOptions } from "mysql2/promise";
import { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } from "../../config";

const pool = mysql.createPool({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  maxIdle: 9,
  connectionLimit: 10, // 最大连接数（推荐：10-20）
  idleTimeout: 30000, // 空闲连接超时（毫秒，推荐：30秒）
  queueLimit: 0,
});

export default pool;
