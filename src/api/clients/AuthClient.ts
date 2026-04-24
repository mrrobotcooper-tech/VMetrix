import { APIRequestContext, APIResponse } from '@playwright/test';
import { logger } from '../../utils/logger';

const log = logger('AuthClient');

export interface LoginPayload {
  username: string;
  password: string;
  expiresInMins?: number;
}

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  async login(payload: LoginPayload): Promise<APIResponse> {
    log.step(`POST /auth/login as "${payload.username}"`);
    return this.request.post('/auth/login', { data: payload });
  }

  async me(token: string): Promise<APIResponse> {
    log.step(`GET /auth/me`);
    return this.request.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
