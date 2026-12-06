import os

os.makedirs("E:/Tempo/.github/workflows", exist_ok=True)

yaml_content = """name: Backend CI

on:
  push:
    paths:
      - backend/**
  pull_request:
    paths:
      - backend/**
  workflow_dispatch:

permissions:
  contents: read

jobs:
  lint:
    name: Lint
    runs-on: ubuntu-latest
    container:
      image: python:3.13-slim
    services:
      postgres:
        image: postgres:16
        ports:
          - '5432:5432'
        env:
          POSTGRES_USER: tempo_test
          POSTGRES_PASSWORD: secret
          POSTGRES_DB: tempo_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      redis:
        image: redis:7
        ports:
          - '6379:6379'
        options: >-
          --health-cmd redis-cli ping
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Cache pip
        uses: actions/cache@v4
        with:
          path: ~/.cache/pip
          key: pip-${{ runner.os }}-${{ hashFiles('backend/pyproject.toml', 'backend/poetry.lock*') }}
          restore-keys: |
            pip-${{ runner.os }}-
      - name: Install dependencies
        working-directory: backend
        run: pip install .[dev]
      - name: Ruff check
        working-directory: backend
        run: ruff check .
      - name: Ruff format --check
        working-directory: backend
        run: ruff format --check .
      - name: MyPy
        working-directory: backend
        run: mypy app
      - name: Test with coverage
        working-directory: backend
        env:
          DATABASE_URL: postgresql://tempo_test:secret@localhost:5432/tempo_test
          REDIS_URL: redis://localhost:6379/0
          SECRET_KEY: test-secret-key-do-not-use
          JWT_SECRET: test-jwt-secret-do-not-use
          ENVIRONMENT: test
        run: |
          pip install pytest pytest-cov
          pytest --cov=app --cov=fail-under=80
"""

with open("E:/Tempo/.github/workflows/backend-ci.yml", "w", encoding="utf-8") as f:
    f.write(yaml_content)
print("backend-ci.yml written successfully")