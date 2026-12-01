import { useState } from "react";
import AddSubjects from "./AddSubjects";
import { BookOpen } from "lucide-react";
import { useGetAllSystemSubjects } from "../../hooks/useSubjects";
import useAddStudentSubjects from "../../hooks/useSubjects";
import MinorCourseMatching from "../data-display/MinorCourseMatching";
import { getCachedDashboard } from "../../Utils/studentDashboardCache";

export default function StudentAddSubjects() {
  const [preview, setPreview] = useState(false);

  const { data: allSystemSubjects } = useGetAllSystemSubjects();
  const { mutate, isPending, isSuccess, isError, error } =
    useAddStudentSubjects();

  // const hasProfile = getCachedDashboard().data.flags.hasProfile;

  //submits subjects
  const handleAddSubjects = (payload) => {
    mutate(payload, {
      onSuccess: (data) => {
        sessionStorage.removeItem("student_dashboard");
        setPreview(true);
      },
    });
  };

  if (preview) return <MinorCourseMatching />;
  return (
    <>
      <AddSubjects
        icon={BookOpen}
        title="Add your subjects"
        subtitle="Enter your matric subjects and marks. You need between 7 and 15 subjects."
        allSystemSubjects={allSystemSubjects ?? []}
        btnText="Submit Subjects"
        handleSubmit={handleAddSubjects}
        error={
          isError
            ? error?.response?.data?.message ||
              "Subjects Submission failed. Try again."
            : null
        }
        success={isSuccess ? "Subjects submitted successfully" : null}
        loading={isPending}
        showAcademicsCategories={true}
      />
    </>
  );
}
