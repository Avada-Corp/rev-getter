import jwt from "jsonwebtoken";
import { JWT_PARTNERS } from "../../all-env";

interface TokenPayload {
  sub: string;
  username: string;
}

export function generatePartnerToken(payload: TokenPayload): string {
  if (!JWT_PARTNERS) {
    throw new Error("JWT_PARTNERS secret is not configured");
  }

  return jwt.sign(payload, JWT_PARTNERS, { expiresIn: "24h" });
}

export function verifyPartnerToken(token: string): TokenPayload {
  const secret = process.env.JWT_PARTNERS;

  if (!secret) {
    throw new Error("JWT_PARTNERS secret is not configured");
  }

  try {
    return jwt.verify(token, secret) as TokenPayload;
  } catch (error) {
    throw new Error("Invalid token");
  }
}
