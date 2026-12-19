import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'books', schema: 'public' })
export class Book {
  @PrimaryGeneratedColumn({ name: 'id', type: 'integer' })
  id: number;

  @Column({ name: 'bookname', type: 'varchar', length: 255 })
  bookname: string;

  @Column({ name: 'bookdescription', type: 'text' })
  bookdescription: string;
}
