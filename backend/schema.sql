CREATE TABLE identifications ( 
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(), 
    common_name TEXT NOT NULL, 
    confidence TEXT NOT NULL CHECK (confidence IN ('high', 'medium', 'low')), 
    result JSONB NOT NULL,
    photo_path TEXT
    );

ALTER TABLE identifications ENABLE ROW LEVEL SECURITY;