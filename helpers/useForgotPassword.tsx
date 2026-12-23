import { useMutation } from "@tanstack/react-query";
import {
  postForgotPassword,
  InputType,
  OutputType,
} from "../endpoints/auth/forgot-password_POST.schema";

export const useForgotPassword = () => {
  return useMutation<OutputType, Error, InputType>({
    mutationFn: (variables) => postForgotPassword(variables),
  });
};