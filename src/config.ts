// В проде замените на URL вашего задеплоенного бэкенда (без слэша в конце).
const PRODUCTION_API_URL = 'https://your-app.up.railway.app';

export const API_BASE = __DEV__ ? 'http://localhost:3000' : PRODUCTION_API_URL;
export const WS_BASE = __DEV__ ? 'http://localhost:3000' : PRODUCTION_API_URL.replace(/^http/, 'ws');
