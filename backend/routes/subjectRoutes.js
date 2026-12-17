const express = require("express");
const router = express.Router();
const subjectController = require("../controllers/subjectController");
const authenticate = require("../middleware/AuthenticationMiddleware");
const authorize = require("../middleware/AuthorizationMiddleware");
const attachProfileId = require("../middleware/profileMiddleware");

router.post(
  "/add",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  subjectController.addSubjects,
);
router.get(
  "/",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  subjectController.getSubjects,
);

router.get("/all", subjectController.getSystemSubjects);

router.patch(
  "/:studentSubjectId/:subjectBatchId",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  subjectController.updateMark,
);

router.get(
  "/categories",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  subjectController.getAllSubjectBatches,
);
router.patch(
  "/selected-category/:batchId",
  authenticate,
  authorize("STUDENT"),
  attachProfileId,
  subjectController.updateSelectedSubjectsCategory,
);

module.exports = router;
