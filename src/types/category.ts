export interface Category {
  id: string;
  name: string;
  linkCount: number;
  createdBy: number;
}

export interface CreateCategoryRequest {
  userId: number;
  name: string;
}
