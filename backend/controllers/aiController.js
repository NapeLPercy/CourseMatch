const dotenv = require("dotenv");
dotenv.config();
const aiRecommendationService = require("../services/aiRecommendationService");
const { getOrCreateDeepDive } = require("../services/aiCourseDeepDiveService");
const {
  getOrCreateCourseComparison,
} = require("../services/aiCourseComparisonService");

/*fetch or create AI scoring + explanation*/
exports.getAIRecommendations = async (req, res) => {
  try {
    const { userId, studentId } = req;
    const { qualifiedCourses, uniSlug: universityAbbrev } = req.body;

    if (!userId || !studentId) {
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });
    }

    if (!qualifiedCourses || qualifiedCourses.length === 0) {
      return res.status(200).json({
        success: true,
        results: [],
        message: "No qualified courses found for this university.",
      });
    }

    const results = await aiRecommendationService.getOrCreateRecommendations({
      userId,
      studentId,
      universityAbbrev,
      qualifiedCourses,
    });

    return res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error generating AI fit results",
    });
  }
};

//fetch or create deep dive data
exports.getAIDeepDive = async (req, res) => {
  try {
    const { userId, studentId } = req;
    const { recommendationId } = req.body;

    if (!userId || !studentId) {
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });
    }

    if (!recommendationId) {
      return res.status(400).json({
        success: false,
        message: "Recommendation id is required.",
      });
    }

    const results = await getOrCreateDeepDive({
      userId,
      studentId,
      recommendationId,
    });

    return res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error generating AI deep dive results",
    });
  }
};

//fetch or create course comparisons
exports.getAICourseComparison = async (req, res) => {
  try {
    const { userId, studentId } = req;
    const { qualifications } = req.body;

    if (!userId || !studentId) {
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });
    }

    if (!qualifications || qualifications.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least two qualifications are required.",
      });
    }

    const comparison = await getOrCreateCourseComparison(
      userId,
      studentId,
      qualifications,
    );

    if (!comparison) {
      return res.status(404).json({
        success: false,
        message: "Comparison not found",
      });
    }

    return res.json({
      success: true,
      comparison,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch comparison",
    });
  }
};
