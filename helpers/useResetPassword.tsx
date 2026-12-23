import { useMutation } from "@tanstack/react-query";
import {
  postResetPassword,
  InputType,
  OutputType,
} from "../endpoints/auth/reset-password_POST.schema";

export const useResetPassword = () => {
  return useMutation<OutputType, Error, InputType>({
    mutationFn: (variables) => postResetPassword(variables),
  });
};