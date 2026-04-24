import { APIRequestContext, APIResponse } from '@playwright/test';
import { logger } from '../../utils/logger';

const log = logger('UsersClient');

export interface ListParams {
  limit?: number;
  skip?: number;
}

export class UsersClient {
  constructor(private readonly request: APIRequestContext) {}

  async list(params: ListParams = {}): Promise<APIResponse> {
    log.step(`GET /users ${JSON.stringify(params)}`);
    return this.request.get('/users', { params: params as Record<string, string | number> });
  }

  async getById(id: number): Promise<APIResponse> {
    log.step(`GET /users/${id}`);
    return this.request.get(`/users/${id}`);
  }

  async search(q: string): Promise<APIResponse> {
    log.step(`GET /users/search?q=${q}`);
    return this.request.get('/users/search', { params: { q } });
  }
}
