import type { CreateShortLinkRequest } from "../types/create-short-link-request";
import type { Link } from "../types/link";
import { api } from "./axios-config";

const URL_PREFIX = "link";

export async function getLinkById(id: string): Promise<Link> {
  const { data } = await api.get<Link>(`${URL_PREFIX}/${id}`);

  return data;
}

export async function getUserLinksByUserId(userId: number): Promise<Link[]> {
  const { data } = await api.get<Link[]>(URL_PREFIX, {
    params: {
      userId,
    },
  });

  return data;
}

export async function createShortLink(
  body: CreateShortLinkRequest,
): Promise<Link> {
  const { data } = await api.post<Link>(URL_PREFIX, body);

  return data;
}

export async function deleteUserLink(id: string): Promise<void> {
  await api.delete(`${URL_PREFIX}/${id}`);
}
