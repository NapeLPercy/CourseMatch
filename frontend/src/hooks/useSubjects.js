import {
  getAllSystemSubjects,
  addStudentSubjects,
} from "../services/subjectService";
import { useQuery, useMutation } from "@tanstack/react-query";

export function useGetAllSystemSubjects() {
  return useQuery({
    queryKey: ["all_system_subjects"],
    queryFn: getAllSystemSubjects,
    select: (res) => res.data.subjects,
  });
}

export default function useAddStudentSubjects() {
  return useMutation({
    mutationFn: (subjects) => addStudentSubjects(subjects),
  });
}
