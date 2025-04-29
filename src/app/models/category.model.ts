export interface Category {
  id: number;
  name: string;
  parent_id?: number;
  is_visible: boolean;
  depth?: number;
  path?: number[];
  children?: Category[];
  url?: string;
  expanded?: boolean;
  description?: string;
}