import "server-only";
import { CopyObjectCommand, DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { tryCatch } from "@/utils/try-catch.util";

const S3ConfigSchema = z.object({
  accountId: z.string().min(1),
  accessKeyId: z.string().min(1),
  secretAccessKey: z.string().min(1),
  bucketName: z.string().min(1),
  objectUrl: z.string().min(1),
});

const s3Config = S3ConfigSchema.parse({
  accountId: process.env.S3_ACCOUNT_ID,
  accessKeyId: process.env.S3_ACCESS_KEY_ID,
  secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  bucketName: process.env.S3_BUCKET_NAME,
  objectUrl: process.env.NEXT_PUBLIC_R2_HOSTNAME ? `https://${process.env.NEXT_PUBLIC_R2_HOSTNAME}` : null,
});

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${s3Config.accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: s3Config.accessKeyId,
    secretAccessKey: s3Config.secretAccessKey,
  },
});

export const S3Service = {
  async getSignedPutUrl(key: string, directory?: string, metadata?: Record<string, string>) {
    const directoryPrefix = directory ? `${directory}/` : "";
    const uploadedKey = `${directoryPrefix}${Date.now()}-${key}`;
    const command = new PutObjectCommand({
      Bucket: s3Config.bucketName,
      Key: uploadedKey,
      Metadata: metadata,
    });

    return {
      uploadUrl: await getSignedUrl(s3, command),
      uploadedUrl: `${s3Config.objectUrl}/${uploadedKey}`,
    };
  },

  async deleteFile(key: string) {
    const command = new DeleteObjectCommand({
      Bucket: s3Config.bucketName,
      Key: key,
    });

    const res = await s3.send(command);

    return {
      ok: res.$metadata.httpStatusCode === 204,
    };
  },

  // 파일을 deleted 폴더(휴지통)로 이동
  async moveToDeleted(key: string) {
    const { data, error } = await tryCatch(async () => {
      // 휴지통(deleted/) 폴더로 이동할 새 경로
      const deletedKey = `deleted/${key}`;

      const command = new CopyObjectCommand({
        Bucket: s3Config.bucketName,
        CopySource: `${s3Config.bucketName}/${key}`,
        Key: deletedKey,
      });

      // 원본 파일을 휴지통 폴더로 복사
      await s3.send(command);

      // 성공적으로 복사 및 삭제 완료
      return { ok: true, deletedKey };
    });

    if (error) {
      if (error.name === "NoSuchKey") {
        return { ok: false, reason: "not_found", error: error.message };
      }
      return { ok: false, reason: "unknown_error", error: error.message };
    }
    return { ok: true, deletedKey: data.deletedKey };
  },
};
