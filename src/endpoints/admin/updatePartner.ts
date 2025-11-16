import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync, guardRequestSuperUserAsync } from "../../shared/guard";
import axios from "axios";
import { PARTNERS_URL } from "../../all-env";
import { generatePartnerToken } from "../helpers/tokenGenerate";

interface UpdatePartnerRequest {
  partnerType: "internal" | "external";
  email: string;
  username?: string;
  commissionType: string;
  commissionPercent?: number;
  selectedUserEmails?: string[];
  fixedPayment?: number;
  disableReferralProgram?: boolean;
}

function validatePartnerRequest(data: UpdatePartnerRequest): string[] {
  const errors: string[] = [];

  if (!data.partnerType || !["internal", "external"].includes(data.partnerType)) {
    errors.push("partnerType должен быть 'internal' или 'external'");
  }

  if (!data.email || typeof data.email !== "string") {
    errors.push("email обязательное поле");
  }

  if (!data.commissionType || typeof data.commissionType !== "string") {
    errors.push("commissionType обязательное поле");
  }

  // Валидация для внутренних партнеров
  if (data.partnerType === "internal") {
    if (!["service", "users"].includes(data.commissionType)) {
      errors.push("Для внутренних партнеров commissionType должен быть 'service' или 'users'");
    }

    if (typeof data.commissionPercent !== "number" || data.commissionPercent < 0 || data.commissionPercent > 100) {
      errors.push("commissionPercent обязательное поле (0-100) для внутренних партнеров");
    }

    if (
      data.commissionType === "users" &&
      (!data.selectedUserEmails || !Array.isArray(data.selectedUserEmails) || data.selectedUserEmails.length === 0)
    ) {
      errors.push("selectedUserEmails обязательное поле для типа 'users'");
    }
  }

  // Валидация для внешних партнеров
  if (data.partnerType === "external") {
    if (!["general_rules", "fixed_payment", "profit_percent"].includes(data.commissionType)) {
      errors.push(
        "Для внешних партнеров commissionType должен быть 'general_rules', 'fixed_payment' или 'profit_percent'",
      );
    }

    if (data.commissionType === "profit_percent") {
      if (typeof data.commissionPercent !== "number" || data.commissionPercent < 0 || data.commissionPercent > 100) {
        errors.push("commissionPercent обязательное поле (0-100) для типа 'profit_percent'");
      }
    }

    if (data.commissionType === "fixed_payment") {
      if (typeof data.fixedPayment !== "number" || data.fixedPayment <= 0) {
        errors.push("fixedPayment обязательное поле (> 0) для типа 'fixed_payment'");
      }
    }

    if (data.commissionType === "general_rules") {
      if (typeof data.disableReferralProgram !== "boolean") {
        errors.push("disableReferralProgram должно быть boolean для типа 'general_rules'");
      }
    }
  }

  return errors;
}

export async function updatePartner(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  console.log("updatePartner isValid: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const partnerId = req.params.id;
  console.log("partnerId: ", partnerId);
  if (!partnerId) {
    res.send({
      status: false,
      errors: ["ID партнера не указан"],
    });
    return;
  }

  const validationErrors = validatePartnerRequest(req.body as UpdatePartnerRequest);
  if (validationErrors.length > 0) {
    res.send({
      status: false,
      errors: validationErrors,
    });
    return;
  }

  try {
    const token = generatePartnerToken({ sub: "1", username: "test" });
    console.log("token: ", token);
    console.log("req.body: ", req.body);

    const response = await axios.put(PARTNERS_URL + `/admin/partners/${partnerId}`, req.body, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    res.send(response.data);
  } catch (error: any) {
    console.error("Error in updatePartner:", error?.response?.data || error.message);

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
