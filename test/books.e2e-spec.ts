import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('BooksController (e2e)', () => {
  let app: INestApplication<App>;
  let createdId: number | undefined;
  let token: string;

  const authorized = () => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    const suffix = Date.now();
    const registered = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        username: `e2e-user-${suffix}`,
        password: 'password123',
      })
      .expect(201);
    token = registered.body.access_token as string;
  });

  afterAll(async () => {
    if (createdId !== undefined) {
      await request(app.getHttpServer())
        .delete(`/books/${createdId}`)
        .set(authorized());
    }
    await app.close();
  });

  it('rejects unauthenticated requests', () => {
    return request(app.getHttpServer()).get('/books').expect(401);
  });

  it('POST /books validates input', () => {
    return request(app.getHttpServer())
      .post('/books')
      .set(authorized())
      .send({ bookname: '' })
      .expect(400);
  });

  it('supports the full CRUD lifecycle', async () => {
    const server = app.getHttpServer();

    const created = await request(server)
      .post('/books')
      .set(authorized())
      .send({
        bookname: 'E2E Test Book',
        bookdescription: 'Created by the e2e test',
      })
      .expect(201)
      .expect((res) => {
        expect(res.body).toMatchObject({
          bookname: 'E2E Test Book',
          bookdescription: 'Created by the e2e test',
        });
        expect(typeof res.body.id).toBe('number');
      });
    createdId = created.body.id as number;

    await request(server)
      .get(`/books/${createdId}`)
      .set(authorized())
      .expect(200)
      .expect((res) => {
        expect(res.body.bookname).toBe('E2E Test Book');
      });

    await request(server)
      .get('/books')
      .set(authorized())
      .expect(200)
      .expect((res) => {
        expect(
          res.body.some((book: { id: number }) => book.id === createdId),
        ).toBe(true);
      });

    await request(server)
      .patch(`/books/${createdId}`)
      .set(authorized())
      .send({ bookname: 'Updated E2E Test Book' })
      .expect(200)
      .expect((res) => {
        expect(res.body.bookname).toBe('Updated E2E Test Book');
        expect(res.body.bookdescription).toBe('Created by the e2e test');
      });

    await request(server)
      .delete(`/books/${createdId}`)
      .set(authorized())
      .expect(204);
    await request(server)
      .get(`/books/${createdId}`)
      .set(authorized())
      .expect(404);
    createdId = undefined;
  });

  it('rejects invalid ids and reports missing books', () => {
    const server = app.getHttpServer();

    return Promise.all([
      request(server)
        .get('/books/not-a-number')
        .set(authorized())
        .expect(400),
      request(server)
        .get('/books/999999999')
        .set(authorized())
        .expect(404),
      request(server)
        .delete('/books/999999999')
        .set(authorized())
        .expect(404),
    ]);
  });
});
