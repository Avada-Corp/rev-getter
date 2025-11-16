import axios from "axios";
import { RequestPost } from "./interfaces";
import { API_URL } from "../all-env";
import { hasAdminAccess, isSuperAdmin, UserWithRole } from "./roleHelpers";

export async function guardRequestAsync(req: RequestPost): Promise<boolean> {
  const token = req.headers.authorization?.split(" ")[1] || "";
  const user: UserWithRole = await axios.post(API_URL + "/auth/user/", { token }).then((d) => d.data);
  return hasAdminAccess(user);
}

export async function guardRequestSuperUserAsync(req: RequestPost): Promise<boolean> {
  const token = req.headers.authorization?.split(" ")[1] || "";
  const user: UserWithRole = await axios.post(API_URL + "/auth/user/", { token }).then((d) => d.data);
  return isSuperAdmin(user);
}
