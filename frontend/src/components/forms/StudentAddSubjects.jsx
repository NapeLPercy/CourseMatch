import { useState } from "react";
import AddSubjects from "./AddSubjects";
import { BookOpen } from "lucide-react";
import { useGetAllSystemSubjects } from "../../hooks/useSubjects";
import useAddStudentSubjects from "../../hooks/useSubjects";
import MinorCourseMatching from "../data-display/MinorCourseMatching";

export default function StudentAddSubjects() {
  const [preview, setPreview] = useState(false);

  const { data: allSystemSubjects } = useGetAllSystemSubjects();
  const { mutate, isPending, isSuccess, isError, error } =
    useAddStudentSubjects();

  //submits subjects
  const handleAddSubjects = (subjects) => {
    const payload = subjects.map((s) => ({ ...s, endorsementSubject: 0 }));
    mutate(payload, {
      onSuccess: (data) => {
        sessionStorage.setItem(
          "endorsement",
          JSON.stringify(data?.data?.endorsement),
        );
        sessionStorage.removeItem("student_dashboard");
        setPreview(true);
      },
      onError: (error) => {
        const errorOutput = error?.response;
        if (
          errorOutput.data.message === "You already added your Subjects" &&
          errorOutput.status === 409
        ) {
          setPreview(true);
          console.log("To handle it here");
        }
      },
    });
  };

  if (preview) return <MinorCourseMatching />;
  return (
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
    />
  );
}
