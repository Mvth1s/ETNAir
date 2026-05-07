-- Table ETNAir (initialisées au premier démarrage)
CREATE TABLE IF NOT EXISTS flights (
	id SERIAL PRIMARY KEY,
	origin VARCHAR(100) NOT NULL,
	destination VARCHAR(100) NOT NULL,
	departur_at TIMESTAMP NOT NULL,
	seats_available INTEGER NOT NULL DEFAULT 0,
	price NUMERIC(10,2) NOT NULL,
	created_at TIMESTAMP DEFAULT NOW()
)