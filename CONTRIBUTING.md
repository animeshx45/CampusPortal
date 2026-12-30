# Contributing to CampusPortal

First off, thank you for considering contributing to **CampusPortal**! Every contribution—whether it is a bug fix, new feature, UI improvement, documentation update, or test—helps make this platform better for students, clubs, and T&P teams.

---

## Code of Conduct

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md) in all interactions within this repository.

---

## How to Contribute

### 1. Find or Open an Issue
- Check existing [Issues](https://github.com/animeshx45/CampusPortal/issues) (especially those labeled `good first issue` or `help wanted`).
- If you want to propose a new feature or report a bug, open a new issue using the provided templates before starting large changes.

### 2. Fork & Clone the Repository
```bash
git clone https://github.com/<your-username>/CampusPortal.git
cd CampusPortal
```

### 3. Set Up Locally

#### Backend (`campus-portal-backend`)
1. Ensure **Java 17+** and **MySQL** (and optionally **Redis**) are installed.
2. Configure environment variables (or update `campus-portal-backend/src/main/resources/application.properties` locally without committing secrets):
   - `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
   - `SPRING_DATA_REDIS_HOST`, `SPRING_DATA_REDIS_PORT`
   - `MAIL_USERNAME`, `MAIL_PASSWORD`
   - `GROQ_API_KEY`
3. Run the backend:
   ```bash
   cd campus-portal-backend
   ./mvnw spring-boot:run
   ```

#### Frontend (`campus-portal-frontend`)
1. Ensure **Node.js 18+** is installed.
2. Install dependencies and start Vite:
   ```bash
   cd campus-portal-frontend
   npm install
   npm run dev
   ```
3. The frontend connects to `http://localhost:5050` by default in dev mode.

### 4. Create a Feature Branch
```bash
git checkout -b feat/your-feature-name
```
Use clear branch prefixes:
- `feat/...` for new features
- `fix/...` for bug fixes
- `docs/...` for documentation updates

### 5. Verify Before Pushing
- **Frontend:** `npm run build` inside `campus-portal-frontend`
- **Backend:** `./mvnw compile` (or `./mvnw test`) inside `campus-portal-backend`
- Make sure **no secrets, API keys, or `.env` files** are committed.

### 6. Open a Pull Request
Push your branch to your fork and open a Pull Request against `main` using the PR template. Describe what changed, why it helps, and attach screenshots for any UI updates.

---

## Ideas for First-Time Contributors
- Adding unit & integration tests for Spring Boot services and React components
- Improving accessibility (ARIA labels, keyboard navigation) and mobile responsiveness
- Adding new curated learning playlists or campus utility tools
- Enhancing documentation and API examples
