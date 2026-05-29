-- Table ETNAir - Schéma conforme au Prisma Schema

CREATE TYPE user_role AS ENUM ('admin', 'client');
CREATE TYPE user_gender AS ENUM ('male', 'female', 'other');

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY,
  "first_name" varchar NOT NULL,
  "last_name" varchar NOT NULL,
  "email" varchar UNIQUE NOT NULL,
  "password" varchar NOT NULL,
  "user_type" user_role NOT NULL,
  "phone" varchar NOT NULL, 
  "avatar_url" varchar,
  "birth_date" date,
  "gender" user_gender,
  "country" varchar default 'France',
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "room" (
  "id" serial PRIMARY KEY,
  "title" varchar NOT NULL,
  "description" text,
  "price" float NOT NULL,
  "rate" float DEFAULT 0 NOT NULL,
  "number_of_rooms" int,
  "latitude" double precision NOT NULL,
  "longitude" double precision NOT NULL,
  "address" varchar NOT NULL,
  "city" varchar NOT NULL,
  "user_id" int,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "availability" (
  "id" serial PRIMARY KEY,
  "room_id" int,
  "start_date" timestamp(6) NOT NULL,
  "end_date" timestamp(6) NOT NULL,
  "is_available" boolean DEFAULT true,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "booking" (
  "id" serial PRIMARY KEY,
  "start_date" timestamp(6) NOT NULL,
  "end_date" timestamp(6) NOT NULL,
  "user_id" int,
  "room_id" int,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "review" (
  "id" serial PRIMARY KEY,
  "content" text NOT NULL,
  "rate" int NOT NULL,
  "date_publish" timestamp(6) DEFAULT now(),
  "user_id" int,
  "room_id" int,
  "booking_id" int,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Clés étrangères
ALTER TABLE "room" ADD CONSTRAINT "room_user_id_fkey" 
  FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "availability" ADD CONSTRAINT "availability_room_id_fkey" 
  FOREIGN KEY ("room_id") REFERENCES "room" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "booking" ADD CONSTRAINT "booking_user_id_fkey" 
  FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "booking" ADD CONSTRAINT "booking_room_id_fkey" 
  FOREIGN KEY ("room_id") REFERENCES "room" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "review" ADD CONSTRAINT "review_user_id_fkey" 
  FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "review" ADD CONSTRAINT "review_room_id_fkey" 
  FOREIGN KEY ("room_id") REFERENCES "room" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE "review" ADD CONSTRAINT "review_booking_id_fkey" 
  FOREIGN KEY ("booking_id") REFERENCES "booking" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
