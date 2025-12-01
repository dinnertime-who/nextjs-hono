"use client";

import { useState } from "react";
import { tryCatch } from "@/utils/try-catch.util";
import { getSignedUploadUrl } from "./s3-service.action";

function validateFile(file: File) {
  if (!file.type) {
    throw new Error(`유효하지 않은 파일입니다. ${file.name}`);
  }
  if (file.name.endsWith(".hwp") || file.name.endsWith(".hwpx")) {
    return new File([file], file.name, { type: "application/octet-stream" });
  }
  return file;
}

export const useS3 = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const handleUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);

    const { data: uploadedUrl, error } = await tryCatch(async () => {
      const uploadedFile = validateFile(file);

      const { uploadUrl, uploadedUrl } = await getSignedUploadUrl(uploadedFile.name);

      const response = await fetch(uploadUrl, {
        method: "PUT",
        body: uploadedFile,
        headers: {
          "Content-Type": uploadedFile.type,
        },
      });

      if (!response.ok) {
        throw new Error(response.statusText, { cause: response.status });
      }

      return uploadedUrl;
    });

    setError(error);
    setIsLoading(false);

    return uploadedUrl;
  };

  return {
    handleUpload,
    isLoading,
    error,
  };
};
