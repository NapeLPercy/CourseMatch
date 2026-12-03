import { useState } from "react";
import AddSubjects from "./AddSubjects";
import { BookOpen } from "lucide-react";
import { useGetAllSystemSubjects } from "../../hooks/useSubjects";
import useAddStudentSubjects from "../../hooks/useSubjects";
import MinorCourseMatching from "../data-display/MinorCourseMatching";
import { getCachedDashboard } from "../../Utils/studentDashboardCache";
import { useNavigate } from "react-router-dom";

export default function StudentAddSubjects() {
  const navigate = useNavigate();
  const { data: allSystemSubjects } = useGetAllSystemSubjects();
  const { mutate, isPending, isSuccess, isError, error } =
    useAddStudentSubjects();

  //submits subjects
  const handleAddSubjects = (payload) => {
    const sanitizedPayload = {
      ...payload,
      subjects: payload.subjects.map(({ id, name, mark }) => ({
        id,
        name,
        mark,
      })),
    };
    mutate(sanitizedPayload, {
      onSuccess: (data) => {
        sessionStorage.removeItem("student_dashboard");
      },
    });
  };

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
