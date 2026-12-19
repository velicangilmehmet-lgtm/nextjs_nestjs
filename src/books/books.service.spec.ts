import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from './book.entity.js';
import { BooksService } from './books.service.js';

describe('BooksService', () => {
  let service: BooksService;
  let repository: {
    find: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  const book: Book = {
    id: 1,
    bookname: 'Clean Code',
    bookdescription: 'A handbook of agile software craftsmanship',
  };

  beforeEach(async () => {
    repository = {
      find: vi.fn(),
      findOneBy: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
      delete: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: getRepositoryToken(Book), useValue: repository },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('findAll returns books ordered by id', async () => {
    repository.find.mockResolvedValue([book]);

    await expect(service.findAll()).resolves.toEqual([book]);
    expect(repository.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
  });

  it('findOne returns a book when found', async () => {
    repository.findOneBy.mockResolvedValue(book);

    await expect(service.findOne(1)).resolves.toEqual(book);
    expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
  });

  it('findOne throws NotFoundException when missing', async () => {
    repository.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('create saves a new book', async () => {
    const dto = {
      bookname: book.bookname,
      bookdescription: book.bookdescription,
    };
    repository.create.mockReturnValue(book);
    repository.save.mockResolvedValue(book);

    await expect(service.create(dto)).resolves.toEqual(book);
    expect(repository.create).toHaveBeenCalledWith(dto);
    expect(repository.save).toHaveBeenCalledWith(book);
  });

  it('update saves changes to an existing book', async () => {
    const existing = Object.assign(new Book(), book);
    repository.findOneBy.mockResolvedValue(existing);
    repository.save.mockImplementation((value: Book) => Promise.resolve(value));

    const updated = await service.update(1, { bookname: 'Refactoring' });

    expect(updated).toBe(existing);
    expect(updated.bookname).toBe('Refactoring');
    expect(updated.bookdescription).toBe(book.bookdescription);
  });

  it('update throws NotFoundException when missing', async () => {
    repository.findOneBy.mockResolvedValue(null);

    await expect(
      service.update(99, { bookname: 'Refactoring' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('remove deletes an existing book', async () => {
    repository.delete.mockResolvedValue({ affected: 1 });

    await expect(service.remove(1)).resolves.toBeUndefined();
    expect(repository.delete).toHaveBeenCalledWith({ id: 1 });
  });

  it('remove throws NotFoundException when missing', async () => {
    repository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.remove(99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
