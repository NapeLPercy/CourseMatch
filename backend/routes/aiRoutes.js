const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");
const authenticate = require("../middleware/AuthenticationMiddleware");
const authorize = require("../middleware/AuthorizationMiddleware");
const attachProfileId = require("../middleware/profileMiddleware");
router.post(
  "/ai-recommendations",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  aiController.getAIRecommendations,
);
router.post(
  "/deep-dive",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  aiController.getAIDeepDive,
);
router.post(
  "/course-comparisons",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  aiController.getAICourseComparison,
);

module.exports = router;
