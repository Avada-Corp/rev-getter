import { markets } from "../shared/helpers";
import { RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User, UserSchema } from "../models/user";
import { guardRequestAsync } from "../shared/guard";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import mongoose from "mongoose";
import axios from "axios";
import { API_URL } from "../all-env";

interface RefInfo {
  email: string;
  chatId: string;
  isReferrals: boolean;
}

interface UserRole {
  id: string;
  name: string;
}

interface AuthUser {
  email: string;
  userRole: UserRole;
}

async function getUserRoles(): Promise<AuthUser[]> {
  try {
    const response = await fetch(`${API_URL}/auth/users`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error("Failed to fetch user roles:", response.statusText);
      return [];
    }

    const data = await response.json();
    return data || [];
  } catch (error) {
    console.error("Error fetching user roles:", error);
    return [];
  }
}

function toEmptyUsers(
  user: { email: string; _id: any },
  usernames: Array<UserName>,
  refsInfo: RefInfo[],
  authUsers: AuthUser[],
) {
  const { username = user.email, parentRef } = usernames.find((u) => u.email === user.email) || {};
  const userNameForRef = usernames.find((u) => u.tgAccount === parentRef);
  const userRole = authUsers.find((authUser) => authUser.email === user.email)?.userRole || null;

  return {
    name: username,
    regDate: new mongoose.Types.ObjectId(user._id).getTimestamp(),
    parentRef: userNameForRef?.username || userNameForRef?.email || null,
    hasReferrals: refsInfo.find((r) => r.email === user.email)?.isReferrals || false,
    email: user.email,
    userRole: userRole,
  };
}

export async function getEmptyUsers(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({
      status: false,
    });
  } else {
    const usernames: Array<UserName> = await getUserNamesAsync();
    const users = await User.find();
    const emptyUsersByTg = usernames.filter((eu) => {
      const userInDb = users.find((u) => {
        return u.email === eu.email;
      });
      return userInDb ? (userInDb.api || []).length === 0 : true;
    });
    const refsInfo: RefInfo[] = await axios
      .post(API_URL + "/auth/getHasRefs/", { emails: emptyUsersByTg.map((e) => e.email) })
      .then((d) => d.data);
    const authUsers = await getUserRoles();
    res.send({
      status: true,
      data: emptyUsersByTg.map((user) => toEmptyUsers(user, usernames, refsInfo, authUsers)),
    });
  }
}
