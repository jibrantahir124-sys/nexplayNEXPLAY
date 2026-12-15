-- NEXPLAY 5.0: select the existing nexplay database before importing.
-- Additive and repeatable; no existing records are deleted.
CREATE TABLE IF NOT EXISTS tournaments (
 id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(100) NOT NULL, game_id INT NOT NULL,
 starts_at DATETIME NOT NULL, ends_at DATETIME NOT NULL, created_by INT NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(game_id) REFERENCES games(id), FOREIGN KEY(created_by) REFERENCES users(id), INDEX(ends_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS tournament_entries (
 tournament_id INT NOT NULL, user_id INT NOT NULL, joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(tournament_id,user_id), FOREIGN KEY(tournament_id) REFERENCES tournaments(id), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS gifts (
 id INT AUTO_INCREMENT PRIMARY KEY, sender_id INT NOT NULL, recipient_id INT NOT NULL, game_id INT NOT NULL,
 price INT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(sender_id) REFERENCES users(id), FOREIGN KEY(recipient_id) REFERENCES users(id), FOREIGN KEY(game_id) REFERENCES games(id),
 INDEX(sender_id), INDEX(recipient_id)
) ENGINE=InnoDB;
