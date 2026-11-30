import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(150),
  
  description: z.string().max(2000).optional(),

  price: z.number().finite().gt(0, "Price must be greater than 0").max(99_999_999.99)
    .refine((value) => Number(value.toFixed(2)) === value, "Price can have at most 2 decimal places"),

  quantity: z.number().int().gt(0, "Quantity must be greater than 0").max(2_147_483_647),
  
  category: z.string().trim().min(1, "Category is required")
    .regex(/^[A-Za-z]+(?:[ &-]*[A-Za-z]+)*$/, "Category can contain letters, spaces, ampersands, and hyphens only")
    .max(100),
});

export type ProductInput = z.infer<typeof productSchema>;

export const productListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).default(""),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;
