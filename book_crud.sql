-- DDL for the book_crud PostgreSQL database
-- Connection parameters:
--   host: localhost
--   port: 5432
--   username: postgres
--   database: book_crud
--   schema: public

CREATE DATABASE book_crud
  WITH OWNER = postgres
  ENCODING = 'UTF8';

\connect book_crud

CREATE SCHEMA IF NOT EXISTS public AUTHORIZATION postgres;

CREATE SEQUENCE IF NOT EXISTS public.books_id_seq
  AS INTEGER
  START WITH 1
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

CREATE TABLE IF NOT EXISTS public.books (
  id INTEGER NOT NULL DEFAULT nextval('public.books_id_seq') PRIMARY KEY,
  bookname VARCHAR(255) NOT NULL,
  bookdescription TEXT NOT NULL
);

ALTER SEQUENCE public.books_id_seq OWNED BY public.books.id;

CREATE TABLE IF NOT EXISTS public.users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
