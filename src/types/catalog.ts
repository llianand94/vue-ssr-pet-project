import type { Part } from "./part";

export interface Category { id: number; slug: string; name: string };

export interface PartsPage {
  items: Part[]
  total: number
  page: number
  pageSize: number
}