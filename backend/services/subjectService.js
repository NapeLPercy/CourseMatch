const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");
const dotenv = require("dotenv");
dotenv.config();
const subjectModel = require("../models/Subject");
const subjectBatchModel = require("../models/SubjectsBatch");
const { insertStudentEndorsement } = require("./studentService");
const SubjectsSanitizer = require("../utils/subjectsSanitizer");
const MatricEndorsement = require("../utils/matrixEndorsement");

/* 1 Clean subjects
2 Compute matric endorsement for 7 clean subjects
3 Compute and insert endorsement */

async function addSubjects(subjects, batchName, year, studentId) {
  const conn = await new Promise((resolve, reject) => {
    db.getConnection((err, connection) => {
      if (err) return reject(err);
      resolve(connection);
    });
  });

  try {
    await conn.promise().beginTransaction();

    //checks if subjects batch already exists
    const existingBatch = await subjectBatchModel.getSubjectBatchByNameAndYear(
      studentId,
      batchName,
      year,
    );

    if (existingBatch) {
      return { batchExists: true };
    }

    //insert subjects batch
    const subjectBatchId = await subjectModel.insertSubjectBatch(
      studentId,
      batchName,
      year,
    );

    //insert subjects
    const subjectValues = subjects.map((s) => [
      studentId,
      s.id,
      subjectBatchId,
      s.mark,
    ]);
    await subjectModel.insertSubjects(subjectValues);

    let { endorsement } = computeEndorsementAndAPSSubjects(subjects);

    await subjectBatchModel.insertBatchEndorsement(
      subjectBatchId,
      endorsement,
      "INDICATIVE",
    );
    //await insertStudentEndorsement(endorsement, userId); MUST REMOVE THIS

    //if batch doesn't exist, this batch is auto selected
    const doesBatchExist =
      await subjectBatchModel.checkIfSelectedBatchExists(studentId);

    if (!doesBatchExist) {
      await subjectBatchModel.updateSelectedBatch(studentId, subjectBatchId);
    }

    await conn.promise().commit();
    /*always return an endorsement, if the req returns before this point,
     it means the subjects already exists, and there endorsement already 
     exists in the sessionStorage*/
    //return { endorsement };
  } catch (error) {
    await conn.promise().rollback();
    throw error;
  } finally {
    conn.release();
  }
}

//Compute endorsement and 7 aps subjects
function computeEndorsementAndAPSSubjects(subjects) {
  const sanitizedSubjects = new SubjectsSanitizer(subjects).sanitize();
  const endorsement = new MatricEndorsement(sanitizedSubjects).determine();
  return { sanitizedSubjects, endorsement };
}
// Get student's subjects list
async function getSubjects(studentId) {
  return await subjectModel.getSubjectsByStudentIdForUser(studentId);
}

//get selected subjects
async function getSelectedBatchSubjects(studentId) {
  return await subjectBatchModel.getSubjectsFromSelectedBatch(studentId);
}
//get all available subjects
async function getSystemSubjects() {
  return await subjectModel.getAllSubjects();
}
// Update a mark value
async function updateMark(
  studentId,
  studentSubjectId,
  subjectBatchId,
  newSubjectMark,
) {
  const conn = await new Promise((resolve, reject) => {
    db.getConnection((err, connection) => {
      if (err) return reject(err);
      resolve(connection);
    });
  });

  try {
    await conn.promise().beginTransaction();

    // Fetch subjects belonging to the specified academic batch.
    // Previously, subjects were fetched directly using studentId.
    const studentSubjects =
      await subjectBatchModel.getSubjectsByBatchId(subjectBatchId);

    // Find the specific student subject record using its unique ID.
    // This prevents updating the wrong subject when the same subject
    // exists in multiple academic batches.
    const subjectToUpdate = studentSubjects.find(
      (subject) => subject.studentSubjectId === Number(studentSubjectId),
    );

    if (!subjectToUpdate) {
      throw new Error("Subject not found.");
    }

    // Update the mark of the selected subject record.
    const result = await subjectModel.updateMark(
      subjectToUpdate.studentSubjectId,
      studentId,
      newSubjectMark,
    );

    if (result.affectedRows !== 1) {
      throw new Error("Failed to update subject mark.");
    }

    // Update the in-memory subject record so endorsement is
    // recalculated using the new mark without fetching subjects again.
    subjectToUpdate.mark = newSubjectMark.toString();

    // Recalculate endorsement using only subjects from this batch.
    const { endorsement } = computeEndorsementAndAPSSubjects(studentSubjects);

    // Save the updated endorsement against the academic batch.
    // This inserts a new evaluation or updates the existing one.
    await subjectBatchModel.insertBatchEndorsement(
      subjectBatchId,
      endorsement,
      "INDICATIVE",
    );
    await conn.promise().commit();

    return true;
  } catch (error) {
    await conn.promise().rollback();
    throw error;
  } finally {
    conn.release();
  }
}

async function getAllSubjectBatches(studentId) {
  return await subjectBatchModel.getSubjectBatchesByStudentId(studentId);
}

async function changeSelectedBatch(studentId, batchId) {
  return await subjectBatchModel.updateSelectedBatch(studentId, batchId);
}
module.exports = {
  getSubjects,
  updateMark,
  addSubjects,
  getSystemSubjects,
  computeEndorsementAndAPSSubjects,
  getAllSubjectBatches,
  changeSelectedBatch,
  getSelectedBatchSubjects,
};
