import {
  getAllSubjectCategories,
  selectSubjectCategory,
} from "../services/subjectService";
import { useMutation, useQuery } from "@tanstack/react-query";

export function useSelectSubjectCategory() {
  return useMutation({
    mutationFn: (categoryId) => selectSubjectCategory(categoryId),
  });
}

export function useGetAllSubjectCategories() {
  return useQuery({
    queryKey: ["subject_categories"],
    queryFn: getAllSubjectCategories,
    select: (res) => res.data.subjectCategories,
  });
}
