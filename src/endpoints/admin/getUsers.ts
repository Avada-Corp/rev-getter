import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { User } from "../../models/user";
import { getUserNamesAsync } from "../../shared/getUserNameByEmail";
import { getAllBotsStatusesAsync } from "../getAllBots";
import { StatusSchema } from "../../models/statuses";
import { guardRequestAsync } from "../../shared/guard";
import { BotStatusInfo, getStatus } from "../getAllStatuses";
import { cryptoDb } from "../../shared/cryptoDb";
import mongoose from "mongoose";
import { API_URL } from "../../all-env";

interface Api {
  key: string | null;
  secret: string | null;
  name: string | null;
  market: string | null;
  rev_id: string | null;
  botIds: string[] | null;
}

interface UserRole {
  id: string;
  name: string;
}

interface AuthUser {
  email: string;
  userRole: UserRole;
}

export interface ApiWithEmail extends Api {
  email: string | null;
  username: string | null;
  status: BotStatusInfo;
  parentRef: string | null;
  commissionType: "monthly" | "weekly";
  tgAccount: string | null;
  userRole: UserRole | null;
  freezePeriod: number | null;
}

export interface UserInterface {
  email: string | null;
  api: Api[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface AdminStateInterface {
  users: UserInterface[];
  meta?: PaginationMeta;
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

async function convertUsers(users: any[]): Promise<any[]> {
  const fullUsers: Array<Omit<ApiWithEmail, "key" | "secret">> = [];
  // const fullUsers: any = [];
  const usernames = await getUserNamesAsync();
  const botStatuses: StatusSchema[] = await getAllBotsStatusesAsync("");
  const authUsers = await getUserRoles();
  users.forEach((user) =>
    (user.api || []).forEach((api) => {
      const { parentRef = null } = usernames.find((u) => u.email === user.email) || {};
      let refName = "";
      if (parentRef != null) {
        const userRef =
          usernames.find((u) => u.tgAccount === parentRef) || usernames.find((u) => u.email === parentRef);

        refName = userRef?.username || userRef?.email || "NO REFERRAL";
      }
      const encryptedSecret = cryptoDb.decodeSite(api.secret);

      // Находим роль пользователя по email
      const userRole = authUsers.find((authUser) => authUser.email === user.email)?.userRole || null;

      const result = {
        email: user.email,
        key: api.key,
        secret: encryptedSecret,
        name: api.name,
        market: api.market,
        rev_id: api.rev_id,
        // botIds: api.botIds,
        botIds: [],
        username: usernames.find((u) => u.email === user.email)?.username || user.email,
        status: getStatus(botStatuses, api.botIds, api.key),
        parentRef: refName,
        commissionType: user.commissionType,
        expirationDate: api.expirationDate,
        tgAccount: user.tgAccount,
        regDate: new mongoose.Types.ObjectId(user._id).getTimestamp(),
        userRole: userRole,
        freezePeriod: user.freezePeriod,
        strategyId: api.strategyId || null,
      };
      fullUsers.push(result);
    }),
  );
  return fullUsers;
}

export async function getAdminUsersOld(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("getAdminUsers is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const users = await User.find();

  const result = {
    status: true,
    data: await convertUsers(users),
  };
  console.log("result getAdminUsers length: ", Buffer.byteLength(JSON.stringify(result)));

  res.send(result);
}

export async function getAdminUsers(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("getAdminUsers is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const page = req.body.page || 1;
  const limit = req.body.limit || 50;
  const skip = (page - 1) * limit;

  const totalUsers = await User.countDocuments();

  // Получаем всех пользователей для сортировки
  const allUsers = await User.find({ api: { $exists: true, $not: { $size: 0 } } });

  // Обогащаем пользователей username'ами для сортировки
  const usernames = await getUserNamesAsync();
  const usersWithUsernames = allUsers.map((user) => ({
    ...user.toObject(),
    username: usernames.find((u) => u.email === user.email)?.username || user.email,
  }));

  // Сортируем по username, затем по email
  usersWithUsernames.sort((a, b) => {
    const usernameA = a.username || a.email || "";
    const usernameB = b.username || b.email || "";
    return usernameA.localeCompare(usernameB);
  });

  // Применяем пагинацию вручную
  const users = usersWithUsernames.slice(skip, skip + limit);

  const totalPages = Math.ceil(totalUsers / limit);

  const meta: PaginationMeta = {
    page,
    limit,
    total: totalUsers,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };

  const result = {
    status: true,
    data: await convertUsers(users),
    meta,
  };

  console.log("result getAdminUsers length: ", Buffer.byteLength(JSON.stringify(result)));
  console.log(`Pagination: page ${page}/${totalPages}, showing ${users.length}/${totalUsers} users`);

  res.send(result);
}
