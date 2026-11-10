# Contributing Guidelines

Thank you for contributing to the **Hafsha & Zeeshan Wedding Invitation Platform**.
To preserve architectural integrity and security, all contributors and AI agents must follow these guidelines.

---

## 1. Development Principles

1. **Zero-Cost Constraint**: Do not introduce dependencies that require paid subscriptions, commercial API keys, or cloud platform vendor lock-in.
2. **Minimal Diff (Ponytail Principle)**: Implement the smallest, cleanest change that completely solves the problem. Reuse existing shared utilities in `@wedding/contracts` and `@wedding/shared`.
3. **Evidence Before Assertions**: Every change must be validated through direct execution of tests, linters, and typechecks.

---

## 2. Local Workflow

```bash
# 1. Ensure dependencies are current
pnpm install

# 2. Run typechecks
pnpm typecheck

# 3. Run unit tests
pnpm test

# 4. Run linter & formatter
pnpm lint
pnpm format:check

# 5. Build applications
pnpm build
```

---

## 3. Commit Conventions

We follow Conventional Commits:

- `feat(scope): ...` for new capabilities
- `fix(scope): ...` for bug fixes
- `docs(scope): ...` for documentation
- `refactor(scope): ...` for code refactoring
- `test(scope): ...` for adding or improving test coverage

---

## 4. Submitting Pull Requests

1. Verify that all 5 verification gates pass (`pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm format:check`, `pnpm build`).
2. Provide a clear description of the change and any modified database schemas or API endpoints.
