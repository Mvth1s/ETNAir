-- Table ETNAir
CREATE TYPE user_role AS ENUM ('tenant', 'owner');

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY,
  "name" varchar NOT NULL,
  "email" varchar UNIQUE NOT NULL,
  "password" varchar NOT NULL,
  "user_type" user_role NOT NULL
);
  
CREATE TABLE IF NOT EXISTS "listing" (
  "id" serial PRIMARY KEY,
  "title" varchar NOT NULL,
  "description" text,
  "price" float NOT NULL,
  "user_id" int
);

CREATE TABLE "availability" (
  "id" serial PRIMARY KEY,
  "listing_id" int,
  "start_date" timestamp NOT NULL,
  "end_date" timestamp NOT NULL,
  "is_available" boolean DEFAULT true
);

CREATE TABLE "booking" (
  "id" serial PRIMARY KEY,
  "start_date" timestamp NOT NULL,
  "end_date" timestamp NOT NULL,
  "user_id" int,
  "listing_id" int
);

CREATE TABLE "comment" (
  "id" serial PRIMARY KEY,
  "content" text NOT NULL,
  "date_publish" timestamp DEFAULT (now()),
  "user_id" int,
  "listing_id" int,
  "booking_id" int
);

COMMENT ON COLUMN "users"."user_type" IS 'ENUM: tenant, owner';

ALTER TABLE "listing" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "availability" ADD FOREIGN KEY ("listing_id") REFERENCES "listing" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "booking" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "booking" ADD FOREIGN KEY ("listing_id") REFERENCES "listing" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "comment" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "comment" ADD FOREIGN KEY ("listing_id") REFERENCES "listing" ("id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "comment" ADD FOREIGN KEY ("booking_id") REFERENCES "booking" ("id") DEFERRABLE INITIALLY IMMEDIATE;
