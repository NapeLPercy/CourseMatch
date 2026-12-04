const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");
const aiRecommendationModel = require("../models/aiRecommendationModel");
const {
  getStudentCompleteProfile
} = require("../services/studentService");

const AiFitService = require("./aiRecommendationsBuilder");

/*
  1. Check if AI recommendations already exist for this university.
  2. Fetch and return them if they exist.
  3. Otherwise, fetch student profile and subjects.
  4. Generate and insert recommendations into DB.
*/
async function getOrCreateRecommendations({
  userId,
  studentId,
  universityAbbrev,
  qualifiedCourses,
}) {
  // 1. Check existing recommendations
  const exists = await aiRecommendationModel.recommendationsExist(
    userId,
    universityAbbrev,
  );

  if (exists) {
    return await aiRecommendationModel.getRecommendations(
      userId,
      universityAbbrev,
    );
  }

  // 2. Fetch profile only when recommendations don't exist
  const studentProfile = await getStudentCompleteProfile(userId);

  if (!studentProfile || !studentProfile.dream_job) {
    throw new Error("Please complete your student profile first.");
  }

  // 3. Fetch subjects only when recommendations don't exist
  const subjects = await getSelectedBatchSubjects(studentId);

  if (!subjects || subjects.length === 0) {
    return [];
  }

  // 4. Generate AI recommendations
  const aiResults = await AiFitService.scoreAndExplainFit({
    studentProfile,
    subjects,
    courses: qualifiedCourses,
  });

  if (!aiResults || aiResults.length === 0) {
    return [];
  }

  const recommendations = aiResults.map((r) => ({
    id: uuidv4(),
    userId,
    universityAbbrev,
    courseCode: r.qualificationCode,
    fitScore: r.fitScore,
    reason: r.reason,
  }));

  // 5. Save recommendations
  const conn = await new Promise((resolve, reject) => {
    db.getConnection((err, connection) => {
      if (err) return reject(err);
      resolve(connection);
    });
  });

  try {
    await conn.promise().beginTransaction();

    await aiRecommendationModel.createRecommendations(conn, recommendations);

    await conn.promise().commit();
  } catch (error) {
    await conn.promise().rollback();
    throw error;
  } finally {
    conn.release();
  }

  // 6. Return saved recommendations
  return await aiRecommendationModel.getRecommendations(
    userId,
    universityAbbrev,
  );
}

//get all my ai recommeded courses
const getAllAiRecommendedCourses = async (userId) => {
  return await aiRecommendationModel.getAllAiRecommendedCourses(userId);
};
module.exports = { getOrCreateRecommendations, getAllAiRecommendedCourses };
