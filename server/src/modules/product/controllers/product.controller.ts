import type { Request, Response } from "express";
import AppError from "../../../utils/AppError.js";
// import * as productService from "../services/product.service.js";
import {
  productListQuerySchema,
  type ProductInput,
} from "../validation/product.validation.js";
import * as productService from "../services/product.service.js";

const parseProductId = (value: string | string[]): number => {
  if (Array.isArray(value)) throw new AppError("Invalid product ID", 400);

  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid product ID", 400);
  }
  return id;
};

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  const query = productListQuerySchema.safeParse(req.query);
  if (!query.success) {
    throw new AppError(query.error.issues[0]?.message ?? "Invalid query parameters", 400);
  }
  res.json(await productService.getProducts(query.data));
};

export const getProduct = async (req: Request, res: Response): Promise<void> => {
  const product = await productService.getProduct(parseProductId(req.params.id));
  res.json(product);
};

export const createProduct = async (req: Request, res: Response): Promise<void> => {
  const product = await productService.createProduct(req.body as ProductInput);
  res.status(201).json(product);
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  const product = await productService.updateProduct(
    parseProductId(req.params.id),
    req.body as ProductInput,
  );
  res.json(product);
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  await productService.deleteProduct(parseProductId(req.params.id));
  res.status(204).send();
};
