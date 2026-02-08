## Architecture

This project uses:

- **Runtime:** [Bun](https://bun.sh/)
- **Framework:** [Hono](https://hono.dev/)
- **Database:** PostgreSQL
  - Using local Docker container instead of serverless DB management tool for convenience
- **ORM/Query Builder:** [Drizzle ORM](https://orm.drizzle.team/)

### Project Structure

- **`/db`**: Drizzle ORM initialization and database connection management. Put schemas here. This is the foundation for other modules.
- **`/config`**: Load `process.env` here to avoid directly accessing environment variables everywhere in other modules. Better to provide validation for `process.env` when initializing the config service.
- **`/web`**: Hono initialization, web lifecycle hooks, and general HTTP errors. This is the foundation for other functional modules.
- **`/bookings`**: Example of a functional module. Usually we have these files in a functional module:
  - **`controller`**: Define the endpoints for this function
    - **`dto`**: Define request/response types. Make sure to discuss with frontend.
    - **`error`**: Specific errors for this function. Define error messages properly since they might be exposed to clients.
  - **`service`**: The core logic of this function
  - **`repository`**: Data access and logic
  - **`util`**: Optional, add if needed. Keep it simple and lightweight without any dependencies.
  - **`const/type`**: If the service contains complex types, define them for better communication between controller - service - repository layers.
- **`index`**: Entry point of the project.

> **Note:** Structure might change from time to time. Just find a suitable way for the project at the moment.

## Setup

1. Create a `.env` file based on `.env.example` with the following configuration:

### Environment Variables

**Application**

- `ENV`: Environment mode (e.g., `dev`, `prod`)

**Web Server**

- `DOMAIN`: Server domain (default: `localhost`)
- `PORT`: Server port (default: `3000`)

**Database**

- `DB_URL`: PostgreSQL connection string (format: `postgresql://username:password@host:port/database`)
- `DB_PORT`: Database port (default: `5432`)
- `DB_DATABASE`: Database name (default: `carlet`)

## Running the App

1. Install Bun runtime before you start the project
2. Install dependencies:
   ```bash
   bun install
   ```
3. Start the database:
   ```bash
   docker compose up
   ```
4. Run database migrations:
   ```bash
   bun run db:migrate
   ```
5. (Optional) Seed the database:
   ```bash
   bun run seed
   ```
6. Start the development server:
   ```bash
   bun run dev
   ```

### Additional Commands

- **Generate migrations**: `bun run db:generate`
- **Push schema changes, for dev only**: `bun run db:push`

## Testing

- Make sure the database is set up and connections are working properly
- Run tests:
  ```bash
  bun run test
  ```
- Run tests in watch mode:
  ```bash
  bun run test:watch
  ```
- It would be better to have integration tests for the API, but for now only mocked tests are applied for convenience

## Design for Bookings API

To handle race conditions for booking, I use a database-level partial unique constraint on the slot time, so that each slot time can only be inserted once with `booking status = confirmed`.

**Pros:**

- Naturally avoids race conditions without complex architecture

**Cons:**

- Happens at the DB level, so we should avoid unnecessary database access by providing some cache for the booked slots. This allows the application to fail early on invalid bookings without finally accessing the database.
