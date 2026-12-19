import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { BooksService } from './books.service.js';
import { bookIdSchema } from './dto/book-id.schema.js';
import {
  createBookSchema,
  type CreateBookDto,
} from './dto/create-book.dto.js';
import {
  updateBookSchema,
  type UpdateBookDto,
} from './dto/update-book.dto.js';
import { Book } from './book.entity.js';

@Controller('books')
@UseGuards(JwtAuthGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(): Promise<Book[]> {
    return this.booksService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', { schema: bookIdSchema }) id: number,
  ): Promise<Book> {
    return this.booksService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createBookSchema }) dto: CreateBookDto,
  ): Promise<Book> {
    return this.booksService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: bookIdSchema }) id: number,
    @Body({ schema: updateBookSchema }) dto: UpdateBookDto,
  ): Promise<Book> {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', { schema: bookIdSchema }) id: number,
  ): Promise<void> {
    return this.booksService.remove(id);
  }
}
