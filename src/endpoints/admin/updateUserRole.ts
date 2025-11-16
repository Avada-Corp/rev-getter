import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestSuperUserAsync } from "../../shared/guard";
import axios from "axios";
import { API_URL } from "../../all-env";
import { UserRole } from "../../shared/roleHelpers";

interface UpdateUserRoleRequest {
  email: string;
  role: UserRole;
}

interface UpdateUserRoleResponse {
  status: boolean;
  message: string;
  user?: { email: string; userRole: UserRole };
}

function validateUpdateUserRoleRequest(data: any): string[] {
  const errors: string[] = [];

  if (!data.email || typeof data.email !== "string") {
    errors.push("email обязательное поле");
  }

  // Проверяем email формат
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.email && !emailRegex.test(data.email)) {
    errors.push("Неверный формат email");
  }

  if (!data.role || typeof data.role !== "string") {
    errors.push("role обязательное поле");
  }

  // Проверяем валидность роли
  const validRoles: UserRole[] = ["Admin", "SuperAdmin", "Marketing", "QA"];
  if (data.role && !validRoles.includes(data.role as UserRole)) {
    errors.push(`role должен быть одним из: ${validRoles.join(", ")}`);
  }

  return errors;
}

export async function updateUserRole(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  console.log("updateUserRole isValid: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const validationErrors = validateUpdateUserRoleRequest(req.body);
  console.log("validationErrors: ", validationErrors);
  if (validationErrors.length > 0) {
    res.send({
      status: false,
      errors: validationErrors,
    });
    return;
  }

  try {
    const { email, role } = req.body;

    // Формируем запрос в нужном формате для API
    const requestData = {
      email: email,
      userRole: role,
    };

    console.log("Sending request to API_URL:", requestData);

    const response = await axios.post(`${API_URL}/auth/updateUserRole`, requestData, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    const responseData: UpdateUserRoleResponse = response.data;
    console.log("API response:", responseData);

    res.send(responseData);
  } catch (error: any) {
    console.error("Error in updateUserRole:", error?.response?.data || error.message);

    if (error?.response?.data) {
      res.send(error.response.data);
    } else {
      res.send({
        status: false,
        errors: ["Внутренняя ошибка сервера"],
      });
    }
  }
}
