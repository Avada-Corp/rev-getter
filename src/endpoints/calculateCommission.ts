import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { MAIN_PARTNER_URL } from "../all-env";
import axios from "axios";

interface CalculateCommissionRequest {
  email: string;
  totalCommissions: number;
  totalBalances: number;
  from: number;
  to: number;
}

interface CommissionReportResponse {
  status: boolean;
  data?: any;
  errors?: string[];
}

export async function calculateCommission(req: RequestPost, res: ResponseGetter): Promise<void> {
  //   const isValid = await guardRequestAsync(req);
  // TODO
  const isValid = true;
  console.log("isValid: ", isValid);
  if (!isValid) {
    res.send({
      status: false,
      errors: ["Not valid request"],
    });
    return;
  }

  console.log("req.body: ", req.body);
  const { email, totalCommissions, totalBalances, from, to } = req.body as CalculateCommissionRequest;

  // Валидация входных данных
  if (
    !email ||
    typeof email !== "string" ||
    typeof totalCommissions !== "number" ||
    typeof totalBalances !== "number" ||
    typeof from !== "number" ||
    typeof to !== "number"
  ) {
    res.send({
      status: false,
      errors: ["Invalid request parameters"],
    });
    return;
  }

  // Дополнительная валидация
  if (totalCommissions < 0 || totalBalances < 0 || from >= to) {
    res.send({
      status: false,
      errors: ["Invalid data values"],
    });
    return;
  }

  try {
    // Отправляем POST запрос на MAIN_PARTNER_URL
    const response = await axios.post<CommissionReportResponse>(
      `${MAIN_PARTNER_URL}/admin/partners/commission-report`,
      {
        email,
        totalCommissions,
        totalBalances,
        from,
        to,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 30000, // 30 секунд таймаут
      },
    );

    if (!response.data.status) {
      res.send({
        status: false,
        errors: response.data.errors || ["Failed to calculate commission"],
      });
      return;
    }

    res.send({
      status: true,
      data: response.data.data,
      messages: ["Commission report sent successfully"],
    });
  } catch (error) {
    console.error("Error calculating commission:", error);

    let errorMessage = "Internal server error";
    if (axios.isAxiosError(error)) {
      if (error.response) {
        errorMessage = `Partner service error: ${error.response.status} - ${error.response.statusText}`;
      } else if (error.request) {
        errorMessage = "Partner service unavailable";
      } else {
        errorMessage = `Request error: ${error.message}`;
      }
    }

    res.send({
      status: false,
      errors: [errorMessage],
    });
  }
}
