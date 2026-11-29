import { useState } from "react";
import SEO from "../ui/SEO";
import AddSubjects from "./AddSubjects";
import { Calculator } from "lucide-react";
import { useGetAllSystemSubjects } from "../../hooks/useSubjects";
import { useGuestGetAllQualifications } from "../../hooks/useGuest";
import MultiCourseFilter from "../../Utils/courseFilters/multiCourseFilter";
import GuestResultsSummary from "../data-display/GuestResultsSummary";
import { calculateApsFaqs } from "../../Utils/textData/SeoFaqs";

export default function GuestCalculateAPS() {
  const [results, setResults] = useState(() => {
    const saved = sessionStorage.getItem("guest-aps-results");
    return saved ? JSON.parse(saved) : null;
  });
  const { data: allSystemSubjects } = useGetAllSystemSubjects();
  const { mutate, isPending, isSuccess, isError, error, reset } =
    useGuestGetAllQualifications();

  const handleCalculateAPS = (subjects) => {
    const payload = subjects.map((s) => ({ ...s, endorsementSubject: 0 }));
    mutate(payload, {
      onSuccess: (data) => {
        const filter = new MultiCourseFilter(
          subjects,
          data?.data?.qualifications,
          data?.data?.endorsement,
        );
        const computedResults = filter.getQualifiedCourses();
        sessionStorage.setItem(
          "guest-aps-results",
          JSON.stringify(computedResults),
        );
        setResults(computedResults);
      },
      onError: (error) => {
        console.log(error?.response, "here is the errro");
      },
    });
  };

  const handleReset = () => {
    sessionStorage.removeItem("guest-aps-results");
    setResults(null);
    reset();
  };

  if (results)
    return (
      <GuestResultsSummary data={results} posts={[]} onReset={handleReset} />
    );
  return (
    <>
      <SEO
        title="APS Calculator South Africa | CourseMatch"
        description="Calculate your APS score and compare university entry requirements."
        url="https://coursematchapp.co.za/aps-calculator"
        faq={calculateApsFaqs}
      />
      <AddSubjects
        icon={Calculator}
        title="Calculate your APS"
        subtitle="Enter your matric subjects and marks to instantly see your APS for different South African universities."
        allSystemSubjects={allSystemSubjects ?? []}
        btnText="Calculate APS"
        handleSubmit={handleCalculateAPS}
        error={
          isError
            ? error.response.data.message || "APS computation failed, try again"
            : null
        }
        success={isSuccess ? "APS successfully computed" : null}
        loading={isPending}
      />
    </>
  );
}
