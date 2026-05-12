--
-- PostgreSQL database dump
--

\restrict SXovKrgZmB0i67ubjXSC0EastVYimJbmND9eybbgcfvrBhPf0SnQTWLIeN4UplO

-- Dumped from database version 15.17
-- Dumped by pg_dump version 15.17

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: user_role; Type: TYPE; Schema: public; Owner: etnair_user
--

CREATE TYPE public.user_role AS ENUM (
    'tenant',
    'owner'
);


ALTER TYPE public.user_role OWNER TO etnair_user;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: availability; Type: TABLE; Schema: public; Owner: etnair_user
--

CREATE TABLE public.availability (
    id integer NOT NULL,
    listing_id integer,
    start_date timestamp without time zone NOT NULL,
    end_date timestamp without time zone NOT NULL,
    is_available boolean DEFAULT true
);


ALTER TABLE public.availability OWNER TO etnair_user;

--
-- Name: availability_id_seq; Type: SEQUENCE; Schema: public; Owner: etnair_user
--

CREATE SEQUENCE public.availability_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.availability_id_seq OWNER TO etnair_user;

--
-- Name: availability_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: etnair_user
--

ALTER SEQUENCE public.availability_id_seq OWNED BY public.availability.id;


--
-- Name: booking; Type: TABLE; Schema: public; Owner: etnair_user
--

CREATE TABLE public.booking (
    id integer NOT NULL,
    start_date timestamp without time zone NOT NULL,
    end_date timestamp without time zone NOT NULL,
    user_id integer,
    listing_id integer
);


ALTER TABLE public.booking OWNER TO etnair_user;

--
-- Name: booking_id_seq; Type: SEQUENCE; Schema: public; Owner: etnair_user
--

CREATE SEQUENCE public.booking_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.booking_id_seq OWNER TO etnair_user;

--
-- Name: booking_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: etnair_user
--

ALTER SEQUENCE public.booking_id_seq OWNED BY public.booking.id;


--
-- Name: comment; Type: TABLE; Schema: public; Owner: etnair_user
--

CREATE TABLE public.comment (
    id integer NOT NULL,
    content text NOT NULL,
    date_publish timestamp without time zone DEFAULT now(),
    user_id integer,
    listing_id integer,
    booking_id integer
);


ALTER TABLE public.comment OWNER TO etnair_user;

--
-- Name: comment_id_seq; Type: SEQUENCE; Schema: public; Owner: etnair_user
--

CREATE SEQUENCE public.comment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.comment_id_seq OWNER TO etnair_user;

--
-- Name: comment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: etnair_user
--

ALTER SEQUENCE public.comment_id_seq OWNED BY public.comment.id;


--
-- Name: flights; Type: TABLE; Schema: public; Owner: etnair_user
--

CREATE TABLE public.flights (
    id integer NOT NULL,
    origin character varying(100) NOT NULL,
    destination character varying(100) NOT NULL,
    departur_at timestamp without time zone NOT NULL,
    seats_available integer DEFAULT 0 NOT NULL,
    price numeric(10,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.flights OWNER TO etnair_user;

--
-- Name: flights_id_seq; Type: SEQUENCE; Schema: public; Owner: etnair_user
--

CREATE SEQUENCE public.flights_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.flights_id_seq OWNER TO etnair_user;

--
-- Name: flights_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: etnair_user
--

ALTER SEQUENCE public.flights_id_seq OWNED BY public.flights.id;


--
-- Name: listing; Type: TABLE; Schema: public; Owner: etnair_user
--

CREATE TABLE public.listing (
    id integer NOT NULL,
    title character varying NOT NULL,
    description text,
    price double precision NOT NULL,
    user_id integer
);


ALTER TABLE public.listing OWNER TO etnair_user;

--
-- Name: listing_id_seq; Type: SEQUENCE; Schema: public; Owner: etnair_user
--

CREATE SEQUENCE public.listing_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.listing_id_seq OWNER TO etnair_user;

--
-- Name: listing_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: etnair_user
--

ALTER SEQUENCE public.listing_id_seq OWNED BY public.listing.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: etnair_user
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying NOT NULL,
    email character varying NOT NULL,
    password character varying NOT NULL,
    user_type public.user_role NOT NULL
);


ALTER TABLE public.users OWNER TO etnair_user;

--
-- Name: COLUMN users.user_type; Type: COMMENT; Schema: public; Owner: etnair_user
--

COMMENT ON COLUMN public.users.user_type IS 'ENUM: tenant, owner';


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: etnair_user
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO etnair_user;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: etnair_user
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: availability id; Type: DEFAULT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.availability ALTER COLUMN id SET DEFAULT nextval('public.availability_id_seq'::regclass);


--
-- Name: booking id; Type: DEFAULT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.booking ALTER COLUMN id SET DEFAULT nextval('public.booking_id_seq'::regclass);


--
-- Name: comment id; Type: DEFAULT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.comment ALTER COLUMN id SET DEFAULT nextval('public.comment_id_seq'::regclass);


--
-- Name: flights id; Type: DEFAULT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.flights ALTER COLUMN id SET DEFAULT nextval('public.flights_id_seq'::regclass);


--
-- Name: listing id; Type: DEFAULT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.listing ALTER COLUMN id SET DEFAULT nextval('public.listing_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: availability; Type: TABLE DATA; Schema: public; Owner: etnair_user
--

COPY public.availability (id, listing_id, start_date, end_date, is_available) FROM stdin;
\.


--
-- Data for Name: booking; Type: TABLE DATA; Schema: public; Owner: etnair_user
--

COPY public.booking (id, start_date, end_date, user_id, listing_id) FROM stdin;
\.


--
-- Data for Name: comment; Type: TABLE DATA; Schema: public; Owner: etnair_user
--

COPY public.comment (id, content, date_publish, user_id, listing_id, booking_id) FROM stdin;
\.


--
-- Data for Name: flights; Type: TABLE DATA; Schema: public; Owner: etnair_user
--

COPY public.flights (id, origin, destination, departur_at, seats_available, price, created_at) FROM stdin;
\.


--
-- Data for Name: listing; Type: TABLE DATA; Schema: public; Owner: etnair_user
--

COPY public.listing (id, title, description, price, user_id) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: etnair_user
--

COPY public.users (id, name, email, password, user_type) FROM stdin;
\.


--
-- Name: availability_id_seq; Type: SEQUENCE SET; Schema: public; Owner: etnair_user
--

SELECT pg_catalog.setval('public.availability_id_seq', 1, false);


--
-- Name: booking_id_seq; Type: SEQUENCE SET; Schema: public; Owner: etnair_user
--

SELECT pg_catalog.setval('public.booking_id_seq', 1, false);


--
-- Name: comment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: etnair_user
--

SELECT pg_catalog.setval('public.comment_id_seq', 1, false);


--
-- Name: flights_id_seq; Type: SEQUENCE SET; Schema: public; Owner: etnair_user
--

SELECT pg_catalog.setval('public.flights_id_seq', 1, false);


--
-- Name: listing_id_seq; Type: SEQUENCE SET; Schema: public; Owner: etnair_user
--

SELECT pg_catalog.setval('public.listing_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: etnair_user
--

SELECT pg_catalog.setval('public.users_id_seq', 1, false);


--
-- Name: availability availability_pkey; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.availability
    ADD CONSTRAINT availability_pkey PRIMARY KEY (id);


--
-- Name: booking booking_pkey; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.booking
    ADD CONSTRAINT booking_pkey PRIMARY KEY (id);


--
-- Name: comment comment_pkey; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_pkey PRIMARY KEY (id);


--
-- Name: flights flights_pkey; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.flights
    ADD CONSTRAINT flights_pkey PRIMARY KEY (id);


--
-- Name: listing listing_pkey; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.listing
    ADD CONSTRAINT listing_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: availability availability_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.availability
    ADD CONSTRAINT availability_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listing(id) DEFERRABLE;


--
-- Name: booking booking_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.booking
    ADD CONSTRAINT booking_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listing(id) DEFERRABLE;


--
-- Name: booking booking_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.booking
    ADD CONSTRAINT booking_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: comment comment_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_booking_id_fkey FOREIGN KEY (booking_id) REFERENCES public.booking(id) DEFERRABLE;


--
-- Name: comment comment_listing_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES public.listing(id) DEFERRABLE;


--
-- Name: comment comment_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- Name: listing listing_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: etnair_user
--

ALTER TABLE ONLY public.listing
    ADD CONSTRAINT listing_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) DEFERRABLE;


--
-- PostgreSQL database dump complete
--

\unrestrict SXovKrgZmB0i67ubjXSC0EastVYimJbmND9eybbgcfvrBhPf0SnQTWLIeN4UplO

