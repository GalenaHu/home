import * as dotenv from "dotenv";

dotenv.config();

export const {
  PORT,
  WS_PORT,
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  HA_HOST,
} = process.env;
