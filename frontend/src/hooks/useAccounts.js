import { getAllAccounts } from "../services/accountService";
import { useQuery } from "@tanstack/react-query";

export const useGetAllAccounts = () => {
  return useQuery({
    queryKey: ["all_accounts"],
    queryFn: getAllAccounts,
    select: (res) => {
      return res.data;
    },
  });
};
