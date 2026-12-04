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
    SELECT
      sb.id,
      sb.name,
      sb.year,
      sb.created_at,
      CASE
        WHEN sp.selected_batch_id = sb.id THEN 1
        ELSE 0
      END AS is_selected
    FROM subject_batch sb
    JOIN student_profile sp
      ON sp.id = sb.student_id
    WHERE sb.student_id = ?
    ORDER BY sb.year DESC, sb.created_at DESC
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },
  //checks if student got any subject batch
  checkIfSelectedBatchExists: async (studentId) => {
    const sql = `
    SELECT selected_batch_id
    FROM student_profile
    WHERE id = ?
    LIMIT 1
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId], (err, result) => {
        if (err) return reject(err);
        resolve(result.length > 0 && result[0].selected_batch_id !== null);
      });
    });
  },
  //change selected batch
  updateSelectedBatch: async (studentId, batchId) => {
    const sql = `
    UPDATE student_profile
    SET selected_batch_id = ?
    WHERE id = ?
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [batchId, studentId], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },
};
