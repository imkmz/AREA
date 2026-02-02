# Git Workflow & Standards

To ensure code quality and avoid conflicts, we follow a strict **Feature Branch Workflow**.

## 🌳 Branching Model

1.  **`main` is protected**: Never push directly to main.
2.  **Naming Convention**:
    *   `feat/name-of-feature` (e.g., `feat/spotify-service`)
    *   `fix/bug-description` (e.g., `fix/login-crash`)
    *   `docs/update-readme`

## 🔄 Pull Request Process

1.  Create your branch from `main`.
2.  Commit your changes using **Conventional Commits** (`feat: ...`, `fix: ...`).
3.  Push to origin.
4.  Open a Pull Request (PR) on GitHub.
5.  **Requirement**: At least one approval is needed to merge.
6.  **Conflicts**: If conflicts occur, rebase your branch on `main` locally before merging.

```bash
git checkout main
git pull
git checkout my-feature
git rebase main
# Fix conflicts if any
git push --force
