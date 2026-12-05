export interface CreateShortLinkRequest {
  username: string;
  longLink: string;
  linkCategoryId?: string;
}
