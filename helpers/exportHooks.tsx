import { useMutation } from "@tanstack/react-query";
import { exportSubscriptions, InputType } from "../endpoints/subscriptions/export_POST.schema";

export function useExportSubscriptions() {
  return useMutation({
    mutationFn: (data: InputType) => exportSubscriptions(data),
    onSuccess: (data) => {
      // Convert base64 to blob
      const byteCharacters = atob(data.data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: data.mimeType });

      // Create download link and trigger click
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.filename;
      document.body.appendChild(a);
      a.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
  });
}