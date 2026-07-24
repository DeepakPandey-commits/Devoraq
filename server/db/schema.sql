-- Devoraq Production PostgreSQL Schema Definition

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  github_id VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  email VARCHAR(255),
  email_verified BOOLEAN DEFAULT FALSE,
  masked_email VARCHAR(255),
  is_public BOOLEAN DEFAULT FALSE,
  is_demo BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Express Session Table (Managed by connect-pg-simple)
CREATE TABLE IF NOT EXISTS session (
  sid VARCHAR PRIMARY KEY NOT NULL,
  sess JSON NOT NULL,
  expire TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS IDX_session_expire ON session (expire);

-- 3. Connected Platforms Table
CREATE TABLE IF NOT EXISTS connected_platforms (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  platform VARCHAR(100) NOT NULL,
  username VARCHAR(255) NOT NULL,
  status VARCHAR(100) NOT NULL DEFAULT 'Connected',
  solved_count INTEGER DEFAULT 0,
  easy_solved INTEGER DEFAULT 0,
  medium_solved INTEGER DEFAULT 0,
  hard_solved INTEGER DEFAULT 0,
  ranking VARCHAR(255) DEFAULT 'Unrated',
  provenance JSONB DEFAULT '{}'::jsonb,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_platform UNIQUE (user_id, platform)
);

-- 4. DSA Problems Table
CREATE TABLE IF NOT EXISTS dsa_problems (
  id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  platform VARCHAR(100) NOT NULL,
  difficulty VARCHAR(50) NOT NULL,
  topic VARCHAR(100) NOT NULL,
  url TEXT,
  date_solved VARCHAR(100),
  sync_method VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, id)
);

-- 5. Roadmap Progress Table (NeetCode 150 / Custom lists)
CREATE TABLE IF NOT EXISTS roadmap_progress (
  user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
  problem_id VARCHAR(255) NOT NULL,
  status VARCHAR(100) NOT NULL,
  source VARCHAR(255),
  source_type VARCHAR(255),
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, problem_id)
);

-- 6. User Settings & Repos Table
CREATE TABLE IF NOT EXISTS user_settings (
  user_id VARCHAR(255) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  privacy_settings JSONB DEFAULT '{"isPublic": false}'::jsonb,
  featured_repo_ids JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
