const pool = require('../config/database');

class Course {
  static async getAll(filterParams) {
    let query = 'SELECT * FROM courses WHERE 1=1';
    const params = [];

    if (filterParams.topic) {
      query += ' AND LOWER(topic) = LOWER(?)';
      params.push(filterParams.topic);
    }

    if (filterParams.description) {
      query += ' AND description LIKE ?';
      params.push(`%${filterParams.description}%`);
    }

    if (filterParams.search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${filterParams.search}%`, `%${filterParams.search}%`);
    }

    if (filterParams.sortBy) {
      const validSortColumns = ['title', 'created_at', 'rating'];
      if (validSortColumns.includes(filterParams.sortBy)) {
        const order = filterParams.order === 'desc' ? 'DESC' : 'ASC';
        query += ` ORDER BY ${filterParams.sortBy} ${order}`;
      }
    }

    const page = parseInt(filterParams.page) || 1;
    const limit = parseInt(filterParams.limit) || 10;
    const offset = (page - 1) * limit;

    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [courses] = await pool.query(query, params);

    const countQuery = query
      .replace('SELECT * FROM courses', 'SELECT COUNT(*) as total FROM courses')
      .replace(/LIMIT \? OFFSET \?/g, '');
    const [countResult] = await pool.query(countQuery, params.slice(0, -2));
    const total = countResult[0].total;

    return {
      data: courses,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  static async create({ title, description, topic, rating }) {
    const [result] = await pool.query(
      'INSERT INTO courses (title, description, topic, rating, created_at) VALUES (?, ?, ?, ?, NOW())',
      [title, description, topic, rating]
    );
    return result.insertId;
  }

  static async update(id, { title, description, topic, rating }) {
    const [rows] = await pool.query('SELECT id FROM courses WHERE id = ?', [id]);
    if (rows.length === 0) return false;

    await pool.query(
      'UPDATE courses SET title = ?, description = ?, topic = ?, rating = ? WHERE id = ?',
      [title, description, topic, rating, id]
    );
    return true;
  }

  static async delete(id) {
    const [rows] = await pool.query('SELECT id FROM courses WHERE id = ?', [id]);
    if (rows.length === 0) return false;

    await pool.query('DELETE FROM courses WHERE id = ?', [id]);
    return true;
  }
}

module.exports = Course;
