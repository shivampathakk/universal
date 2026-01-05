export const API_CONFIG = {
  PRODUCTS_BASE_URL: 'https://api.escuelajs.co/api/v1',
  PRODUCTS_LIST_PATH: '/products',
  PRODUCT_DETAIL_PATH: (id) => `/products/${id}`,

  JSON_SERVER_BASE_URL: __DEV__
    ? 'http://10.0.2.2:3000'
    : 'http://YOUR_LAN_IP:3001',
};
