const { v4: uuidv4 } = require("uuid");
const db = require("../config/db");
const AiCourseComparisonModel = require("../models/aiCourseComparisonModel");
const { generateCourseComparison } = require("./aiCourseComparisonBuilder");
const { getStudentCompleteProfile } = require("../services/studentService");
const { getSelectedBatchSubjects } = require("../services/subjectService");

async function getOrCreateCourseComparison(userId, studentId, qualifications) {
  const courseCodes = qualifications.map((course) => course.course_code);

  // 1. CHECK IF COMPARISON EXISTS FIRST
  const existing = await AiCourseComparisonModel.getByUserAndCourses(
    userId,
    courseCodes,
  );

  if (existing) {
    return {
      id: existing.id,
      userId: existing.user_id,
      comparisonData:
        typeof existing.comparison_data === "string"
          ? JSON.parse(existing.comparison_data)
          : existing.comparison_data,
    };
  }

  // 2. FETCH PROFILE AND SUBJECTS ONLY IF COMPARISON DOESN'T EXIST
  const profile = await getStudentCompleteProfile(userId);

  if (!profile || !profile.dream_job) {
    throw new Error("Please complete your student profile first.");
  }

  const subjects = await getSelectedBatchSubjects(studentId);

  if (!subjects || subjects.length === 0) {
    return null;
  }

  // 3. GENERATE AI
  const comparisonData = await generateCourseComparison(
    qualifications[0],
    qualifications[1],
    profile,
    subjects,
  );

  // 4. SAVE COMPARISON
  const id = uuidv4();

  const conn = await new Promise((resolve, reject) => {
    db.getConnection((err, connection) => {
      if (err) return reject(err);
      resolve(connection);
    });
  });

  try {
    await conn.promise().beginTransaction();

    await AiCourseComparisonModel.insertComparison(conn, {
      id,
      userId,
      comparisonData: JSON.stringify(comparisonData),
    });

    for (const courseCode of courseCodes) {
      await AiCourseComparisonModel.insertCourseLink(conn, id, courseCode);
    }

    await conn.promise().commit();
  } catch (error) {
    await conn.promise().rollback();
    throw error;
  } finally {
    conn.release();
  }

  // 5. FETCH CREATED COMPARISON
  const createdRow = await AiCourseComparisonModel.getByUserAndCourses(
    userId,
    courseCodes,
  );

  if (!createdRow) return null;

  return {
    id: createdRow.id,
    userId: createdRow.user_id,
    comparisonData:
      typeof createdRow.comparison_data === "string"
        ? JSON.parse(createdRow.comparison_data)
        : createdRow.comparison_data,
  };
}
module.exports = { getOrCreateCourseComparison };
