export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  categories: number[];
  custom_url: {
    url: string;
    is_customized: boolean;
  };
  variants: Variant[];
  image: string;
  fields: {
    [key: string]: string;
  };
}

export interface Variant {
  id: number;
  sku: string;
  sku_id: number;
  price: number | null;
  calculated_price: number;
  sale_price: number | null;
  image_url: string;
  inventory_level: number;
  option_values: OptionValue[];
}

export interface OptionValue {
  id: number;
  label: string;
  option_id: number;
  option_display_name: string;
}