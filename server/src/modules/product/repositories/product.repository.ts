import { Prisma, type Product } from "@prisma/client";
// import {prisma,Prisma} from "../../../config/database.js";
import prisma from "../../../config/database.js";

export const findPage = (
  skip: number,
  take: number,
  search: string,
): Promise<Product[]> => {
  const where: Prisma.ProductWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  return prisma.product.findMany({
    where,
    skip,
    take,
    orderBy: { id: "desc" },
  });
};

export const count = (search = ""): Promise<number> => {
  const where: Prisma.ProductWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};
  return prisma.product.count({ where });
};

export const findById = (id: number): Promise<Product | null> =>
  prisma.product.findUnique({ where: { id } });

export const create = (data: Prisma.ProductCreateInput): Promise<Product> =>
  prisma.product.create({ data });

export const update = (
  id: number,
  data: Prisma.ProductUpdateInput,
): Promise<Product> => prisma.product.update({ where: { id }, data });

export const remove = (id: number): Promise<number> =>
  prisma.product.deleteMany({ where: { id } }).then((result) => result.count);
