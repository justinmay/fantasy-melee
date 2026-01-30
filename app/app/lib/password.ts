import { randomBytes, scryptSync } from "crypto";

export function hashPassword(password: string): {
  hash: string;
  salt: string;
} {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(
  password: string,
  hash: string,
  salt: string
): boolean {
  const hashToVerify = scryptSync(password, salt, 64).toString("hex");
  return hash === hashToVerify;
}
