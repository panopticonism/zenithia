import jwt from "jsonwebtoken";

export const createSession = (id: string, email: string) => ({
  id,
  email,
  token: jwt.sign({ id, user: email }, process.env.JWT_TOKEN_KEY as string, {
    expiresIn: "24h",
  }),
});
