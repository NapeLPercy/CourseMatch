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
  //get batch by name and surname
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
  //get subjects batches, shows selected batch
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

  //get subjects under a specific batch
  getSubjectsByBatchId: async (batchId) => {
    const sql = `
    SELECT
      ss.student_subject_id AS studentSubjectId,
      ss.subject_id AS id,
      s.name,
      ss.mark,
      ss.endorsement_subject,
      ss.batch_id
    FROM student_subject ss
    JOIN subject s
      ON ss.subject_id = s.subject_id
    WHERE ss.batch_id = ?
    ORDER BY ss.mark DESC;
  `;

    return new Promise((resolve, reject) => {
      db.query(sql, [batchId], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  //subjects from the selected batch only
  getSubjectsFromSelectedBatch: async (studentId) => {
    const sql = `
    SELECT
      ss.student_subject_id,
      ss.subject_id AS id,
      s.name,
      ss.mark,
      ss.endorsement_subject,
      ss.batch_id
    FROM student_subject ss
    JOIN subject s
      ON s.subject_id = ss.subject_id
    JOIN student_profile sp
      ON sp.id = ss.student_id
    WHERE ss.student_id = ?
      AND ss.batch_id = sp.selected_batch_id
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

  //student_batch_evaluation
  insertBatchEndorsement: async (batchId, endorsement, endorsementStatus) => {
    const sql = `
    INSERT INTO student_batch_evaluation (
      batch_id,
      endorsement,
      endorsement_status
    )
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE
      endorsement = VALUES(endorsement),
      endorsement_status = VALUES(endorsement_status)
  `;

    return new Promise((resolve, reject) => {
      db.query(
        sql,
        [batchId, endorsement, endorsementStatus],
        (err, result) => {
          if (err) return reject(err);
          resolve(result);
        },
      );
    });
  },
};
