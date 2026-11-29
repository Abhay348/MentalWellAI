-- Reference schema (MySQL 8). The app creates these tables automatically on first start;
-- you only need to run the first two lines yourself.
CREATE DATABASE IF NOT EXISTS mentalwell CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mentalwell;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  age_group VARCHAR(10) NULL,
  sleep_hours FLOAT NOT NULL,
  sleep_quality INT NOT NULL,
  physical_activity FLOAT NOT NULL,
  screen_time FLOAT NOT NULL,
  stress_level INT NOT NULL,
  workload INT NOT NULL,
  social_interaction INT NOT NULL,
  work_life_balance INT NOT NULL,
  mood_score INT NOT NULL,
  relaxation_frequency INT NOT NULL,
  water_intake FLOAT NULL,
  predicted_score FLOAT NOT NULL,
  score_category VARCHAR(40) NOT NULL,
  range_low FLOAT NOT NULL,
  range_high FLOAT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_assess_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT ck_sleep_hours CHECK (sleep_hours BETWEEN 0 AND 24),
  CONSTRAINT ck_sleep_quality CHECK (sleep_quality BETWEEN 1 AND 10),
  CONSTRAINT ck_activity CHECK (physical_activity BETWEEN 0 AND 600),
  CONSTRAINT ck_screen CHECK (screen_time BETWEEN 0 AND 24),
  CONSTRAINT ck_stress CHECK (stress_level BETWEEN 1 AND 10),
  CONSTRAINT ck_workload CHECK (workload BETWEEN 1 AND 10),
  CONSTRAINT ck_social CHECK (social_interaction BETWEEN 0 AND 14),
  CONSTRAINT ck_balance CHECK (work_life_balance BETWEEN 1 AND 10),
  CONSTRAINT ck_mood CHECK (mood_score BETWEEN 1 AND 10),
  CONSTRAINT ck_relax CHECK (relaxation_frequency BETWEEN 0 AND 14),
  CONSTRAINT ck_score CHECK (predicted_score BETWEEN 0 AND 100),
  INDEX idx_assess_user (user_id)
);

CREATE TABLE model_metrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  model_name VARCHAR(60) NOT NULL,
  mae FLOAT NOT NULL,
  rmse FLOAT NOT NULL,
  r2_score FLOAT NOT NULL,
  is_best BOOLEAN NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
