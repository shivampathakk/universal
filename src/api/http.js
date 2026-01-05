import axios from 'axios';
import { API_CONFIG } from '../config/api';

export const productsHttp = axios.create({
  baseURL: API_CONFIG.PRODUCTS_BASE_URL,
  timeout: 15000,
});

export const jsonHttp = axios.create({
  baseURL: API_CONFIG.JSON_SERVER_BASE_URL,
  timeout: 15000,
});
