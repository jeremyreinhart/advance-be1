const pool = require('../config/database');

class User {
  static async create({ fullname, username, password, email, verification_token }) {
    const [result] = await pool.query(
      "INSERT INTO users (fullname, username, password, email, verification_token, is_verified) VALUES (?, ?, ?, ?, ?, 'not yet verified')",
      [fullname, username, password, email, verification_token]
    );
    return result.insertId;
  }

  static async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  static async findByVerificationToken(token) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE verification_token = ?',
      [token]
    );
    return rows[0];
  }

  static async markAsVerified(userId) {
    await pool.query(
      "UPDATE users SET is_verified = 'verified', verification_token = NULL WHERE id = ?",
      [userId]
    );
  }

  static async updateProfilePicture(userId, filename) {
    await pool.query(
      'UPDATE users SET profile_picture = ? WHERE id = ?',
      [filename, userId]
    );
  }

  static async findById(userId) {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );
    return rows[0];
  }
}

module.exports = User;