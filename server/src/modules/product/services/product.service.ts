import type { Product as PrismaProduct } from "@prisma/client";
import AppError from "../../../utils/AppError.js";
import * as productRepository from "../repositories/product.repository.js";
import type { ProductInput } from "../validation/product.validation.js";

export type ProductResponse = Omit<PrismaProduct, "price"> & { price: number };

const toResponse = (product: PrismaProduct): ProductResponse => ({
  ...product,
  price: product.price.toNumber(),
});

export const getProducts = async ({ page, limit, search }: {
  page: number;
  limit: number;
  search: string;
}) => {
  const [totalItems, totalProducts] = await Promise.all([
    productRepository.count(search),
    productRepository.count(),
  ]);
  const totalPages = Math.ceil(totalItems / limit);
  const currentPage = totalPages === 0 ? 1 : Math.min(page, totalPages);
  const products = await productRepository.findPage(
    (currentPage - 1) * limit,
    limit,
    search,
  );

  return {
    products: products.map(toResponse),
    page: currentPage,
    limit,
    totalItems,
    totalPages,
    totalProducts,
  };
};

export const getProduct = async (id: number): Promise<ProductResponse> => {
  const product = await productRepository.findById(id);
  if (!product) throw new AppError("Product not found", 404);
  return toResponse(product);
};

export const createProduct = async (input: ProductInput): Promise<ProductResponse> => {
  const product = await productRepository.create({
    name: input.name,
    description: input.description ?? "",
    price: input.price,
    quantity: input.quantity,
    category: input.category,
  });
  return toResponse(product);
};

export const updateProduct = async (
  id: number,
  input: ProductInput,
): Promise<ProductResponse> => {
  await getProduct(id);
  const product = await productRepository.update(id, {
    name: input.name,
    description: input.description ?? "",
    price: input.price,
    quantity: input.quantity,
    category: input.category,
  });
  return toResponse(product);
};

export const deleteProduct = async (id: number): Promise<void> => {
  const deletedCount = await productRepository.remove(id);
  if (deletedCount === 0) throw new AppError("Product not found", 404);
};
