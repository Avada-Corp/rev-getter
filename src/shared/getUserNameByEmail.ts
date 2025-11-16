import axios from "axios";
import { RequestPost, ResponseGetter } from "./interfaces";
import { API_URL } from "../all-env";

export async function getUserNames(req: RequestPost, res: ResponseGetter): Promise<void> {
  const userNames = await getUserNamesAsync();
  res.send({ status: true, data: userNames });
}

export interface UserName {
  email: string;
  username: string | null;
  tgAccount: string | null;
  _id: string | null;
  parentRef: string | null;
}

export async function getUserNamesAsync(): Promise<Array<UserName>> {
  return await axios.get(API_URL + "/auth/getUsernames/").then((d) => d.data);
}

export async function getUserNameByEmail(email: string): Promise<string> {
  const usernames: Array<{ email: string; username: string | null }> = await getUserNamesAsync();
  return usernames.find((u) => u.email === email)?.username || email;
}
