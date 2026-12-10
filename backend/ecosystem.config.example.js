const path = require('path');
const { name } = require('./package.json');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const env = {
  PORT: process.env.PORT || 28312,
  WS_PORT: process.env.WS_PORT || 28313,
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_NAME: process.env.DB_NAME,
  HA_HOST: process.env.HA_HOST,
};

module.exports = {
  apps: [{
    name,
    script: path.join(__dirname, 'dist/index.js'),
    instances: require('os').cpus().length,
    autorestart: true,
    env_development: { ...env, NODE_ENV: 'development' },
    env_production: { ...env, NODE_ENV: 'production' },
  }],
};
