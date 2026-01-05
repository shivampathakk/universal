import { productsHttp, jsonHttp } from './http';
import { API_CONFIG } from '../config/api';
import { toProduct } from './productAdapter';

export async function fetchRemoteProducts() {
  const res = await productsHttp.get(API_CONFIG.PRODUCTS_LIST_PATH);
  return (res.data ?? []).map(toProduct);
}

export async function fetchRemoteProductDetail(id) {
  const res = await productsHttp.get(API_CONFIG.PRODUCT_DETAIL_PATH(id));
  return toProduct(res.data);
}

export async function fetchCustomProducts() {
  const res = await jsonHttp.get('/customProducts');
  return (res.data ?? []).map((x) => ({
    id: String(x.id),
    title: x.title,
    subtitle: x.category,
    price: Number(x.price),
    image: x.image,
    description: x.description,
    raw: x,
  }));
}

export async function fetchCustomProductDetail(id) {
  const res = await jsonHttp.get(`/customProducts/${id}`);
  const x = res.data;
  return {
    id: String(x.id),
    title: x.title,
    subtitle: x.category,
    price: Number(x.price),
    image: x.image,
    description: x.description,
    raw: x,
  };
}
