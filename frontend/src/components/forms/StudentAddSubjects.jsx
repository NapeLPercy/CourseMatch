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

  // const { hasPersonalityProfile, hasCarrerGoals } =
  //   getCachedDashboard().data.flags;

  //submits subjects
  const handleAddSubjects = (payload) => {
    mutate(payload, {
      onSuccess: (data) => {
        sessionStorage.removeItem("student_dashboard");
        // //navigate to career goals
        // if (hasCarrerGoals) {
        //   navigate("/student/add/career-goals", {
        //     state: { throughAddSubjects: true },
        //   });
        //   return;
        // } else if (hasPersonalityProfile) {
        //   navigate("/student/add/personality", {
        //     state: { throughAddSubjects: true },
        //   });
        // }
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
