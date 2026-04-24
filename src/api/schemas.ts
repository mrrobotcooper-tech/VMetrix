import { z } from 'zod';

export const AuthLoginResponseSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  gender: z.string(),
  image: z.string().url(),
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
export type AuthLoginResponse = z.infer<typeof AuthLoginResponseSchema>;

export const ProductSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative().optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  thumbnail: z.string().url().optional(),
});
export type Product = z.infer<typeof ProductSchema>;

export const ProductListSchema = z.object({
  products: z.array(ProductSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
});
export type ProductList = z.infer<typeof ProductListSchema>;

export const UserSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  username: z.string(),
});
export type User = z.infer<typeof UserSchema>;

export const UserListSchema = z.object({
  users: z.array(UserSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
});
export type UserList = z.infer<typeof UserListSchema>;

export const ErrorMessageSchema = z.object({
  message: z.string(),
});
