# nextjs_nestjs

Full stack app example.

## Books CRUD API (NestJS + PostgreSQL + TypeORM)

Connects to local PostgreSQL database `book_crud`, schema `public`, table `books`.

The existing `books` table is mapped with these columns:

- `id` (integer, primary key)
- `bookname` (varchar 255)
- `bookdescription` (text)

### Setup

Copy `.env.example` to `.env` and fill in your local PostgreSQL credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=book_crud
DB_SCHEMA=public
PORT=3000
```

Install, run, and test:

```bash
npm install
npm run start:dev
npm test
npm run test:e2e
```

### Endpoints

| Method | Route        | Description                          |
| ------ | ------------ | ------------------------------------ |
| GET    | `/books`     | List all books                       |
| GET    | `/books/:id` | Get one book                         |
| POST   | `/books`     | Create a book                        |
| PATCH  | `/books/:id` | Update `bookname`/`bookdescription`  |
| DELETE | `/books/:id` | Delete a book (204 No Content)       |

Request bodies are validated with Zod via `StandardSchemaValidationPipe`:

```json
{
  "bookname": "Clean Code",
  "bookdescription": "A handbook of agile software craftsmanship"
}
```
