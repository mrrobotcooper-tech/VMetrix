import { APIRequestContext, APIResponse } from '@playwright/test';
import { logger } from '../../utils/logger';

const log = logger('ProductsClient');

export interface ListParams {
  limit?: number;
  skip?: number;
  select?: string;
}

export interface ProductInput {
  title: string;
  price?: number;
  description?: string;
  category?: string;
  brand?: string;
  stock?: number;
}

export class ProductsClient {
  constructor(private readonly request: APIRequestContext) {}

  async list(params: ListParams = {}): Promise<APIResponse> {
    log.step(`GET /products ${JSON.stringify(params)}`);
    return this.request.get('/products', { params: params as Record<string, string | number> });
  }

  async getById(id: number): Promise<APIResponse> {
    log.step(`GET /products/${id}`);
    return this.request.get(`/products/${id}`);
  }

  async search(q: string): Promise<APIResponse> {
    log.step(`GET /products/search?q=${q}`);
    return this.request.get('/products/search', { params: { q } });
  }

  async create(data: ProductInput): Promise<APIResponse> {
    log.step(`POST /products/add -> ${data.title}`);
    return this.request.post('/products/add', { data });
  }

  async update(id: number, data: Partial<ProductInput>): Promise<APIResponse> {
    log.step(`PUT /products/${id}`);
    return this.request.put(`/products/${id}`, { data });
  }

  async delete(id: number): Promise<APIResponse> {
    log.step(`DELETE /products/${id}`);
    return this.request.delete(`/products/${id}`);
  }
}
