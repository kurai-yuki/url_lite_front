import { api } from "./axios-config";
import type { Category, CreateCategoryRequest } from "../types/category";

const URL_PREFIX = "/link-category";

export async function getCategoryById(id: number): Promise<Category> {
  const { data } = await api.get<Category>(`${URL_PREFIX}/${id}`);

  return data;
}

export async function getUserCategories(userId: number): Promise<Category[]> {
  const { data } = await api.get<Category[]>(`${URL_PREFIX}/user/${userId}`);

  return data;
}

export async function createCategory(
  body: CreateCategoryRequest,
): Promise<Category> {
  const { data } = await api.post<Category>(URL_PREFIX, body);

  return data;
}

export async function updateCategory(
  id: string,
  name: string,
  userId: number,
): Promise<Category> {
  const { data } = await api.patch<Category>(`${URL_PREFIX}/${id}`, {
    name,
    userId,
  });

  return data;
}
