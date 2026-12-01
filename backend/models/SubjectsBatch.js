const db = require("../config/db");

module.exports = {
  //insert subject batch

  insertSubjectBatch: async (studentId, name, year) => {
    const sql = `
      INSERT INTO subject_batch (student_id, name, year)
      VALUES (?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId, name, year], (err, result) => {
        if (err) return reject(err);

        resolve(result.insertId);
      });
    });
  },
  //get batch by name ans surname
  getSubjectBatchByNameAndYear: async (studentId, name, year) => {
    const sql = `
    SELECT id, name, year
    FROM subject_batch
    WHERE student_id = ?
      AND name = ?
      AND year = ?
    LIMIT 1
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId, name, year], (err, result) => {
        if (err) return reject(err);
        resolve(result[0] || null);
      });
    });
  },
  //get subjects batches
  getSubjectBatchesByStudentId: async (studentId) => {
    const sql = `
    SELECT id, name, year, created_at
    FROM subject_batch
    WHERE student_id = ?
    ORDER BY year DESC, created_at DESC
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },
};
