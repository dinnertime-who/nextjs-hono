/**
 * server에서만 동작해야하는 파일이지만
 * better-auth generate시에 import "server-only";가 있으면 동작하지 않아서 주석처리
 */
// import "server-only";
import * as bcrypt from "bcrypt-ts";

const SALT_ROUNDS = 10;

export async function hashPassword(password: string) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hashedPassword: string) {
  return await bcrypt.compare(password, hashedPassword);
}
