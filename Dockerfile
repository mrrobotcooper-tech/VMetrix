# syntax=docker/dockerfile:1.7
# Portable, reproducible execution image for the VMetrix QA automation suite.
# Uses Microsoft's official Playwright image (already ships with browsers + deps).
FROM mcr.microsoft.com/playwright:v1.49.1-jammy

ENV CI=true
ENV NODE_ENV=test
WORKDIR /app

COPY package*.json tsconfig.json playwright.config.ts ./
RUN npm ci --ignore-scripts

COPY src ./src
COPY tests ./tests
COPY .env.example ./.env.example

RUN cp .env.example .env

CMD ["npx", "playwright", "test"]
