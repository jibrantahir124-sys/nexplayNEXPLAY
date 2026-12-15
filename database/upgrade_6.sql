-- Additive NEXPLAY update. Select nexplay first; no existing data is removed.
CREATE TABLE IF NOT EXISTS direct_messages (
 id INT AUTO_INCREMENT PRIMARY KEY,
 sender_id INT NOT NULL, recipient_id INT NOT NULL,
 body VARCHAR(1000) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 read_at DATETIME NULL,
 FOREIGN KEY(sender_id) REFERENCES users(id),
 FOREIGN KEY(recipient_id) REFERENCES users(id),
 INDEX(sender_id,recipient_id,id), INDEX(recipient_id,read_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
