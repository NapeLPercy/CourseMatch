const { v4: uuidv4 } = require("uuid");
const dotenv = require("dotenv");
dotenv.config();
const {
  getSubjects,
  addSubjects,
  updateMark,
  getSystemSubjects,
  getAllSubjectBatches,
  changeSelectedBatch
} = require("../services/subjectService");

/*Add subjects*/
exports.addSubjects = async (req, res) => {
  try {
    const {
      subjectsData: { subjects, batchName, year },
    } = req.body;

    const userId = req.userId;
    const studentId = req.studentId;
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "You are not authorized" });
    }

    if (!subjects || !batchName || !year) {
      return res.status(400).json({
        success: false,
        message: "Subjects information is required",
      });
    }

    const result = await addSubjects(subjects, batchName, year, studentId);

    if (result?.batchExists) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a batch with this name and year.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Subjects added successfully",
      subjects: subjects,
      batchName: batchName,
      year: year,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while adding subjects",
    });
  }
};

// Get subjects for a student
exports.getSubjects = async (req, res) => {
  try {
    const { userId, studentId } = req;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "You are not authorized" });
    }

    if (!studentId) {
      return res
        .status(400)
        .json({ success: false, message: "Student id is required" });
    }
    //delegate to subject model
    const subjects = await getSubjects(studentId);

    return res.status(200).json({
      subjects: subjects,
      success: true,
      message: "Subjects successfuly fetched!",
    });
  } catch (error) {
    console.error("Get subjects error:", error);
    return res.status(500).json({
      message: "Error fetching subjects",
      success: false,
    });
  }
};

//get all saved subjects in the system
exports.getSystemSubjects = async (req, res) => {
  try {
    const subjects = await getSystemSubjects();

    return res.status(200).json({
      subjects,
      success: true,
      message: "System Subjects successfuly fetched!",
    });
  } catch (error) {
    console.error("Get System subjects error:", error);
    return res.status(500).json({
      message: "Error fetching System subjects",
      success: false,
    });
  }
};

exports.updateMark = async (req, res) => {
  try {
    console.log("in the update mark");
    const { subjectId } = req.params;
    const { newSubjectMark } = req.body;
    const { userId, studentId } = req;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "You are not authorized" });
    }

    if (newSubjectMark === undefined || newSubjectMark === null) {
      return res.status(400).json({ message: "Mark is required" });
    }

    // optional: validate mark is a number 0-100
    const markNum = Number(newSubjectMark);
    if (!Number.isFinite(markNum) || markNum < 0 || markNum > 100) {
      return res.status(400).json({ message: "Mark must be 0-100" });
    }

    const updated = await updateMark(userId, studentId, subjectId, markNum);

    return res.status(200).json({
      message: updated ? "Mark updated" : "Subject not updated.",
      success: updated,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Server error: ",
      success: false,
    });
  }
};

//getAllSubjectBatches);
exports.getAllSubjectBatches = async (req, res) => {
  try {
    const { userId, studentId } = req;

    if (!userId || !studentId) {
      return res
        .status(401)
        .json({ success: false, message: "You are not authorized" });
    }

    const allBatches = await getAllSubjectBatches(studentId);

    return res.status(200).json({
      message: "Subject categories fetched successfully",
      success: true,
      subjectCategories: allBatches,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Server error: ",
      success: false,
    });
  }
};

//updateSelectedSubjectsCategory);
exports.updateSelectedSubjectsCategory = async (req, res) => {
  try {
    const { batchId } = req.params;
    const { userId, studentId } = req;

    if (!userId || !studentId) {
      return res
        .status(401)
        .json({ success: false, message: "You are not authorized" });
    }

    if (!batchId) {
      return res
        .status(401)
        .json({ success: false, message: "Batch id is required" });
    }

    const updated = await changeSelectedBatch(studentId,batchId);

    return res.status(200).json({
      message: updated
        ? "Subject category updated"
        : "Subject category not updated.",
      success: updated,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Server error: ",
      success: false,
    });
  }
};
