import { useState, useEffect } from "react";
import { Plus, Trash2, Send, X, AlertCircle, CheckCircle2 } from "lucide-react";
import "../../styles/AddSubjects.css";
import { useSubjects } from "../../context/SubjectContext";
import SubmitSuccess from "../ui/SubmitSuccess";
import SubmitError from "../ui/SubmitError";
import ProgressBar from "../ui/ProgressBar";
import PageHeader from "../ui/PageHeader";
import { validate, validateBatch } from "../../Utils/subjectsValidater";
import SubjectSelect from "../ui/SubjectSelect";
export default function AddSubjects({
  icon,
  title,
  subtitle,
  btnText,
  allSystemSubjects,
  handleSubmit,
  error,
  success,
  loading,
  showAcademicsCategories = false,
}) {
  const { getSubjects } = useSubjects();

  const [subjects, setSubjects] = useState([{ name: "", mark: "" }]);
  const [batchName, setBatchName] = useState("");
  const [year, setYear] = useState(""); //new Date().getFullYear()
  const [errors, setErrors] = useState([]);
  const MAX = 15;
  const MIN = 7;

  const takenNames = new Set(subjects.map((s) => s.name).filter(Boolean));

  const batches = ["Term 1", "Term 2", "Term 3", "Term 4", "Matric"];
  const years = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - i,
  );

  const addRow = () => {
    if (subjects.length >= MAX) return;
    setSubjects((prev) => [...prev, { name: "", mark: "" }]);
  };

  const deleteRow = (i) => {
    setSubjects((prev) => prev.filter((_, idx) => idx !== i));
  };

  const change = (i, field, val) => {
    setSubjects((prev) => {
      const copy = [...prev];

      if (field === "subject") {
        copy[i] = {
          ...copy[i],
          ...val,
        };
      } else {
        copy[i] = { ...copy[i], [field]: val };
      }

      return copy;
    });

    if (errors.length) setErrors([]);
  };

  useEffect(() => {
    const subjectsData = getSubjects();

    if (subjectsData && subjectsData.length > 0) {
      // Use a Map to keep only one subject per subjectName
      const uniqueSubjects = Array.from(
        new Map(
          subjectsData.map((subject) => [subject.name, subject]),
        ).values(),
      );
      setSubjects(uniqueSubjects);
    }
  }, []);

  //btn click handler
  const handleBtnClick = () => {
    const subjectErrors = validate(subjects);

    const batchErrors = showAcademicsCategories
      ? validateBatch(batchName, year)
      : [];

    const allErrors = [...subjectErrors, ...batchErrors];

    setErrors(allErrors);

    if (allErrors.length) return;

    showAcademicsCategories
      ? handleSubmit({ subjects, year, batchName })
      : handleSubmit(subjects);
  };

  const requirements = [
    {
      label: "7–15 subjects",
      met: subjects.length >= MIN && subjects.length <= MAX,
    },
    {
      label: "Maths / Tech Maths / Maths Lit",
      met: subjects.some((s) =>
        [
          "Mathematics",
          "Technical Mathematics",
          "Mathematical Literacy",
        ].includes(s.name),
      ),
    },
    {
      label: "Life Orientation",
      met: subjects.some((s) => s.name === "Life Orientation"),
    },
    {
      label: "At least one FAL",
      met: subjects.some((s) => s.name.endsWith("FAL")),
    },
    {
      label: "At least one HL",
      met: subjects.some((s) => s.name.endsWith("HL")),
    },
  ];

  return (
    <div className="as">
      {/* Header */}
      <PageHeader icon={icon} title={title} subtitle={subtitle} />

      {/* Requirements strip */}
      <div className="as__reqs">
        {requirements.map((r) => (
          <div
            key={r.label}
            className={`as__req ${r.met ? "as__req--met" : ""}`}
          >
            <CheckCircle2
              size={13}
              strokeWidth={2.2}
              className="as__req-icon"
            />
            {r.label}
          </div>
        ))}
      </div>

      {/* Progress */}
      <ProgressBar current={subjects.length} max={MAX} />

      {/* Rows grid */}
      <div className="as__rows">
        {subjects.map((s, i) => (
          <div
            key={i}
            className="as__row"
            style={{ animationDelay: `${i * 0.04}s` }}
          >
            <span className="as__row-num">{i + 1}</span>

            <SubjectSelect
              value={s.name}
              onChange={(val) => change(i, "subject", val)}
              takenNames={takenNames}
              subjects={allSystemSubjects}
            />

            <div className="as__mark-wrap">
              <input
                type="number"
                className="as__mark-input"
                placeholder="%"
                min="0"
                max="100"
                value={s.mark}
                onChange={(e) => change(i, "mark", e.target.value)}
              />
            </div>

            {subjects.length > 1 && (
              <button
                type="button"
                className="as__delete"
                onClick={() => deleteRow(i)}
                aria-label={`Remove row ${i + 1}`}
              >
                <Trash2 size={15} strokeWidth={2} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Subjects batch */}
      {showAcademicsCategories && (
        <div className="as__batch-fields">
          <div className="as__batch-field">
            <label htmlFor="batchName" className="as__batch-label">
              Academic Term
            </label>

            <select
              id="batchName"
              className="as__batch-select"
              value={batchName}
              onChange={(e) => {
                setBatchName(e.target.value);
                if (errors.length) setErrors([]);
              }}
              required
            >
              <option value="">Select academic term</option>
              {batches.map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
          </div>

          <div className="as__batch-field">
            <label htmlFor="batchYear" className="as__batch-label">
              Academic year
            </label>

            <select
              id="batchYear"
              className="as__batch-select"
              value={year}
              onChange={(e) => {
                setYear(Number(e.target.value));
                if (errors.length) setErrors([]);
              }}
              required
            >
              <option value="">Select academic year</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <div className="as__errors">
          <div className="as__errors-header">
            <AlertCircle size={15} strokeWidth={2} />
            <span>Please fix the following</span>
            <button
              type="button"
              className="as__errors-dismiss"
              onClick={() => setErrors([])}
            >
              <X size={13} strokeWidth={2.2} />
            </button>
          </div>
          <ul className="as__errors-list">
            {errors.map((e, i) => (
              <li key={i} className="as__error-item">
                <X size={11} strokeWidth={2.5} className="as__error-bullet" />
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Success  and failure*/}
      {success && <SubmitSuccess success={success} />}
      {error && <SubmitError error={error} />}

      {/* Actions */}
      <div className="as__actions">
        {subjects.length < MAX && (
          <button type="button" className="as__add-btn" onClick={addRow}>
            <Plus size={15} strokeWidth={2.2} />
            Add Subject
          </button>
        )}
        <button
          type="button"
          className="as__submit-btn"
          onClick={handleBtnClick}
          disabled={loading}
        >
          {loading ? (
            <span className="as__spinner" />
          ) : (
            <Send size={16} strokeWidth={2.2} />
          )}
          {loading ? "Saving…" : btnText}
        </button>
      </div>
    </div>
  );
}
