import { useMemo, useState } from "react";
import { Layers, Calendar, Check, LoaderCircle } from "lucide-react";
import {
  useSelectSubjectCategory,
  useGetAllSubjectCategories,
} from "../../hooks/useSubjectCategories";
import { formatTimestamp } from "../../Utils/datetime";
import EmptyState from "../ui/EmptyState";
import ErrorState from "../ui/ErrorState";
import SubmitSuccess from "../ui/SubmitSuccess";
import SubmitError from "../ui/SubmitError";
import "../../styles/SubjectsSettings.css";
import PageHeader from "../ui/PageHeader";

export default function SubjectsSettings() {
  const {
    data: categories,
    isPending: isLoading,
    isError,
    refetch,
  } = useGetAllSubjectCategories();

  const {
    mutate: selectCategory,
    isPending: isSaving,
    isSuccess: isSaved,
    isError: isSaveError,
    error: saveError,
    reset: resetSave,
  } = useSelectSubjectCategory();

  // the batch the student has clicked but not yet saved
  const [pickedId, setPickedId] = useState(null);

  // saved selection first; everything else keeps the API order
  const batches = useMemo(
    () =>
      [...(categories ?? [])].sort(
        (a, b) => Number(b.is_selected) - Number(a.is_selected),
      ),
    [categories],
  );

  const pickedBatch = batches.find((b) => b.id === pickedId);

  function togglePick(id) {
    resetSave(); // clear any old success / error banner
    setPickedId((prev) => (prev === id ? null : id)); // second click un-picks
  }

  function handleSave() {
    if (pickedId === null || isSaving) return;
    selectCategory(pickedId, {
      onSuccess: () => {
        setPickedId(null);
        refetch(); // remove if your hook already invalidates the query
      },
    });
  }

  const saveMessage =
    saveError?.response?.data?.message ||
    saveError?.message ||
    "We couldn't update your batch. Please try again.";

  if (isLoading) {
    return (
      <div className="bs">
        <BatchSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        message="We couldn't load your batches. Please try again."
        onRetry={refetch}
      />
    );
  }

  if (batches.length === 0) {
    return <EmptyState message="There are no batches available yet." />;
  }

  return (
    <div className="bs">
      <PageHeader
        icon={Layers}
        title="Academic Categories"
        subtitle="Select the academic term you want CourseMatch to use when evaluating your course eligibility and generating recommendations."
        pillTwo={`${batches?.length || 0} ${batches?.length === 1 ? "category" : "categories"}`}
      />

      <ul className="bs__grid">
        {batches.map((batch) => {
          const isSelected = Boolean(batch.is_selected);
          const isPicked = batch.id === pickedId;

          const body = (
            <>
              <div className="bs__card-top">
                <span className="bs__card-icon" aria-hidden="true">
                  <Layers size={18} strokeWidth={2} />
                </span>

                {isSelected && (
                  <span className="bs__pill">
                    <Check size={11} strokeWidth={3} />
                    Selected
                  </span>
                )}
                {isPicked && (
                  <span className="bs__pick-mark" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
              </div>

              <h3 className="bs__card-name">{batch.name}</h3>

              <div className="bs__card-meta">
                <span className="bs__meta">
                  <Calendar size={12} strokeWidth={2} />
                  {batch.year}
                </span>
                <span className="bs__meta bs__meta--muted">
                  Added {formatTimestamp(batch.created_at)}
                </span>
              </div>
            </>
          );

          return (
            <li key={batch.id} className="bs__item">
              {isSelected ? (
                <div className="bs__card bs__card--selected">{body}</div>
              ) : (
                <button
                  type="button"
                  className={`bs__card bs__card--pickable${isPicked ? " bs__card--picked" : ""}`}
                  aria-pressed={isPicked}
                  disabled={isSaving}
                  onClick={() => togglePick(batch.id)}
                >
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="bs__footer">
        {isSaved && <SubmitSuccess success="Your batch has been updated." />}
        {isSaveError && <SubmitError error={saveMessage} />}

        <div className="bs__action-row">
          <p className="bs__hint">
            {pickedBatch
              ? `${pickedBatch.name} ${pickedBatch.year} will become your selected batch.`
              : "Pick a batch above to change your selection."}
          </p>

          <button
            type="button"
            className="bs__btn"
            disabled={pickedId === null || isSaving}
            aria-busy={isSaving}
            onClick={handleSave}
          >
            {isSaving && (
              <LoaderCircle
                size={15}
                strokeWidth={2.2}
                className="bs__spinner"
              />
            )}
            {isSaving ? "Saving…" : "Select batch"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* Placeholder cards while the batches load */
function BatchSkeleton({ count = 3 }) {
  return (
    <div className="bs__grid" aria-busy="true" aria-label="Loading batches">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bs__card bs__card--skel">
          <div className="bs__skel bs__skel--icon" />
          <div className="bs__skel bs__skel--title" />
          <div className="bs__skel bs__skel--line" />
        </div>
      ))}
    </div>
  );
}
