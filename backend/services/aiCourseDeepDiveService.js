const { v4: uuidv4 } = require("uuid");
const db = require("../config/db");
const aiCourseDeepDiveModel = require("../models/aiCourseDeepDiveModel");
const { generateDeepDive } = require("./aiCourseDeepDiveBuilder");
const {
  getSingleMatchedCourse,
  getStudentCompleteProfile,
} = require("../services/studentService");
const { getSelectedBatchSubjects } = require("../services/subjectService");

const {
  cleanProfile,
  cleanSubjects,
  cleanQualification,
} = require("./aiInputSanitizer");

const getOrCreateDeepDive = async ({ userId, studentId, recommendationId }) => {
  // 1. Fetch recommended course
  const recommendedCourse = await getSingleMatchedCourse(
    userId,
    recommendationId,
  );

  if (!recommendedCourse) {
    throw new Error("Recommended course not found.");
  }
  // 2. Check existing deep dive
  const existingDeepDive = await aiCourseDeepDiveModel.getDeepDive({
    userId,
    courseId: recommendedCourse.course_code,
  });

  if (existingDeepDive) {
    return appendMissingProperties(existingDeepDive, recommendedCourse);
  }

  // 3. Fetch profile and subjects only when deep dive doesn't exist
  const studentProfile = await getStudentCompleteProfile(userId);

  if (!studentProfile || !studentProfile.dream_job) {
    throw new Error("Please complete your student profile first.");
  }

  const subjects = await getSelectedBatchSubjects(studentId);

  if (!subjects || subjects.length === 0) {
    return null;
  }

  // 4. Clean unnecessary data
  const cleanSubjectsData = cleanSubjects(subjects);
  const cleanProfileData = cleanProfile(studentProfile);
  const cleanQualificationData = cleanQualification(recommendedCourse);

  const aiInput = {
    qualification: cleanQualificationData,
    profile: cleanProfileData,
    subjects: cleanSubjectsData,
  };

  // 5. Generate AI data
  let generatedDeepDive = await generateDeepDive(aiInput);

  generatedDeepDive = appendMissingProperties(
    generatedDeepDive,
    recommendedCourse,
  );

  const deepDive = {
    id: uuidv4(),
    userId,
    courseId: recommendedCourse.course_code,
    ...generatedDeepDive,
  };

  // 6. Persist
  await aiCourseDeepDiveModel.createDeepDive(deepDive);

  deepDive.createdAt = Date.now();

  return deepDive;
};

function appendMissingProperties(deepDive, course) {
  const {
    minimum_nqf: nqf,
    fit_score,
    minimum_aps: aps,
    faculty_name: faculty,
    qualification_name,
    university_name,
  } = course;

  return Object.assign(deepDive, {
    nqf,
    fit_score,
    aps,
    faculty,
    qualification_name,
    university_name,
  });
}

module.exports = { getOrCreateDeepDive };
