import { useState, useMemo } from "react";
import { Edit3, BookOpen, TrendingUp } from "lucide-react";
import EditmarkModal from "../forms/EditmarkModal";
import EmptyState from "../ui/EmptyState";
import "../../styles/ViewSubjects.css";
import PageHeader from "../ui/PageHeader";

function getMarkBand(mark) {
  if (mark >= 80)
    return { cls: "vs__card-mark--distinction", label: "Distinction" };
  if (mark >= 70) return { cls: "vs__card-mark--strong", label: "Strong" };
  if (mark >= 60) return { cls: "vs__card-mark--solid", label: "Solid" };
  if (mark >= 50)
    return { cls: "vs__card-mark--developing", label: "Developing" };
  if (mark >= 40) return { cls: "vs__card-mark--emerging", label: "Emerging" };
  return { cls: "vs__card-mark--needs-support", label: "Needs support" };
}

function SubjectsSkeleton() {
  return (
    <div className="vs__grid">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="vs__card vs__card--skel" style={{ "--i": i }}>
          <div className="vs__skel vs__skel--name" />
          <div className="vs__skel vs__skel--bar" />
          <div className="vs__skel vs__skel--badge" />
        </div>
      ))}
    </div>
  );
}

export default function ViewSubjects({
  subjects = [],
  onSave,
  loading,
  onUpdateError,
}) {
  const [editingSubject, setEditingSubject] = useState(null);
  const [activeBatch, setActiveBatch] = useState(null);

  // Get unique batches from the returned subjects
  const batches = useMemo(() => {
    const uniqueBatches = new Map();

    subjects.forEach((subject) => {
      const key = `${subject.batch_name}-${subject.batch_year}`;

      if (!uniqueBatches.has(key)) {
        uniqueBatches.set(key, {
          name: subject.batch_name,
          year: subject.batch_year,
          key,
        });
      }
    });

    return Array.from(uniqueBatches.values()).sort(
      (a, b) => Number(b.year) - Number(a.year) || a.name.localeCompare(b.name),
    );
  }, [subjects]);

  // Select the first batch by default
  const selectedBatch =
    batches.find((batch) => batch.key === activeBatch) || batches[0];

  // Filter subjects using the selected batch
  const filteredSubjects = selectedBatch
    ? subjects.filter(
        (subject) =>
          subject.batch_name === selectedBatch.name &&
          Number(subject.batch_year) === Number(selectedBatch.year),
      )
    : [];

  const avg = filteredSubjects.length
    ? Math.round(
        filteredSubjects.reduce((s, sub) => s + Number(sub.mark), 0) /
          filteredSubjects.length,
      )
    : null;

  return (
    <div className="vs">
      <PageHeader
        icon={BookOpen}
        title="My subjects"
        subtitle="View and manage your submitted subjects and academic results."
        pillOne={
          filteredSubjects.length > 0
            ? `${filteredSubjects.length} subject${
                filteredSubjects.length !== 1 ? "s" : ""
              }`
            : null
        }
        pillTwo={avg !== null ? `Avg ${avg}%` : null}
      />

      {loading && <SubjectsSkeleton />}

      {!loading && subjects.length === 0 && (
        <EmptyState message="You haven't submitted any subjects yet. Add your subjects to get matched with courses." />
      )}

      {!loading && subjects.length > 0 && (
        <>
          {/* Batch tabs */}
          <div className="vs__tabs-wrapper">
            <div className="vs__tabs">
              {batches.map((batch) => (
                <button
                  key={batch.key}
                  type="button"
                  className={`vs__tab ${
                    selectedBatch?.key === batch.key ? "vs__tab--active" : ""
                  }`}
                  onClick={() => setActiveBatch(batch.key)}
                >
                  <span>{batch.name}</span>
                  <span className="vs__tab-year">{batch.year}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected batch subjects */}
          {filteredSubjects.length === 0 ? (
            <EmptyState message="No subjects have been submitted for this batch yet. Add subjects to see them here." />
          ) : (
            <div className="vs__grid">
              {filteredSubjects.map((subject, i) => {
                const { cls, label } = getMarkBand(Number(subject.mark));
                const mark = Number(subject.mark);

                return (
                  <div
                    key={subject.student_subject_id}
                    className="vs__card"
                    style={{ "--i": i }}
                  >
                    <div className="vs__card-header">
                      <div className="vs__card-icon">
                        <TrendingUp size={15} strokeWidth={2} />
                      </div>

                      <button
                        className="vs__card-edit"
                        onClick={() => setEditingSubject(subject)}
                        aria-label={`Edit ${subject.name}`}
                      >
                        <Edit3 size={13} strokeWidth={2.2} />
                        Edit
                      </button>
                    </div>

                    <h3 className="vs__card-name">{subject.name}</h3>

                    <div className="vs__bar-wrap">
                      <div className="vs__bar-track">
                        <div
                          className={`vs__bar-fill ${cls}`}
                          style={{ width: `${mark}%` }}
                        />
                      </div>
                    </div>

                    <div className={`vs__card-mark ${cls}`}>
                      <span className="vs__card-mark-value">{mark}%</span>
                      <span className="vs__card-mark-label">{label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {editingSubject && (
        <EditmarkModal
          subject={editingSubject}
          onSave={async (payload) => {
            const success = await onSave(payload);

            if (success) {
              setEditingSubject(null);
            }
          }}
          onClose={() => setEditingSubject(null)}
          onUpdateError={onUpdateError}
        />
      )}
    </div>
  );
}
