import { useQuery, useMutation } from "@tanstack/react-query";
import {
  guestFilterQualifications,
  guestGetAllQualifications,
} from "../services/guestService";

export function useGuestFilterQualifications(courseCategory) {
  return useQuery({
    queryKey: [courseCategory],
    queryFn: () => guestFilterQualifications(courseCategory),
  });
}

export function useGuestGetAllQualifications() {
  return useMutation({
    mutationFn: (subjects) => guestGetAllQualifications(subjects),
  });
}
