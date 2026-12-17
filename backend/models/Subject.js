const db = require("../config/db");

module.exports = {
  // Insert student's subjects
  insertSubjects: async (subjectValues) => {
    const sql = `
      INSERT INTO student_subject (
        student_id,
        subject_id,
        batch_id,
        mark
      )
      VALUES ?
    `;

    return new Promise((resolve, reject) => {
      db.query(sql, [subjectValues], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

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

  // Check if student has submitted subjects
  subjectsExist: async (studentId) => {
    const sql = `
      SELECT 1
      FROM student_subject
      WHERE student_id = ?
      LIMIT 1
    `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId], (err, rows) => {
        if (err) return reject(err);
        resolve(rows.length > 0);
      });
    });
  },

  // Get student's subjects
  getSubjectsByStudentIdForUser: async (studentId) => {
    const sql = `
    SELECT
      ss.student_subject_id,
      ss.subject_id AS id,
      s.name,
      ss.mark,
      ss.endorsement_subject,
      sb.id AS batch_id,
      sb.name AS batch_name,
      sb.year AS batch_year,
      CASE
        WHEN sb.id = sp.selected_batch_id THEN 1
        ELSE 0
      END AS is_selected
    FROM student_subject ss
    JOIN subject s
      ON ss.subject_id = s.subject_id
    JOIN subject_batch sb
      ON ss.batch_id = sb.id
    JOIN student_profile sp
      ON ss.student_id = sp.id
    WHERE ss.student_id = ?
    ORDER BY ss.mark, sb.year DESC, sb.created_at DESC;
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [studentId], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  //Update single mark value
  updateMark: async (studentSubjectId, studentId, subjectMark) => {
    const sql = `
      UPDATE student_subject
      SET mark = ?
      WHERE student_subject_id = ? AND student_id = ?
    `;

    return new Promise((resolve, reject) => {
      db.query(
        sql,
        [subjectMark, studentSubjectId, studentId],
        (err, result) => {
          if (err) return reject(err);
          resolve(result);
        },
      );
    });
  },
  // Get all subjects except generic English
  getAllSubjects: async () => {
    const sql = `
    SELECT subject_id AS id, name
    FROM subject
    WHERE name <> 'English'
    ORDER BY name;
  `;
    return new Promise((resolve, reject) => {
      db.query(sql, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  },
};
