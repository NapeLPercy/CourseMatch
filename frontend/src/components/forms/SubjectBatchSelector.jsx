import { useState } from "react";

const batches = [
  "Term 1",
  "Term 2",
  "Term 3",
  "Term 4",
];

const SubjectsBatchSelector = ({ onBatchSelect }) => {
  const [batchName, setBatchName] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!batchName || !year) return;

    onBatchSelect({
      name: batchName,
      year: Number(year),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <select
        value={batchName}
        onChange={(e) => setBatchName(e.target.value)}
        required
      >
        <option value="">Select batch</option>
        {batches.map((batch) => (
          <option key={batch} value={batch}>
            {batch}
          </option>
        ))}
      </select>

      <select
        value={year}
        onChange={(e) => setYear(e.target.value)}
        required
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>

      <button type="submit" disabled={!batchName}>
        Select batch
      </button>
    </form>
  );
};

export default SubjectsBatchSelector;