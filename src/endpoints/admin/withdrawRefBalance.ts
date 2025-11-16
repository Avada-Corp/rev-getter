import axios from "axios";
import { PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseInterface } from "../../shared/interfaces";
import { ResponseGetter } from "../../shared/interfaces";

interface WithdrawBalanceRequest {
  email: string;
  amount: number;
  explanation?: string;
}

export async function withdrawBalance(req: RequestPost, res: ResponseGetter) {
  try {
    if (!(await guardRequestAsync(req))) {
      return res.status(403).json({ status: false, errors: ["Unauthorized request"] });
    }

    const { email, amount, explanation = "Admin withdrawal" } = req.body as WithdrawBalanceRequest;

    if (!email || typeof amount !== "number") {
      return res.status(400).json({ status: false, errors: ["Invalid request parameters"] });
    }
    console.log(" }: ", {
      email,
      amount,
      explanation,
    });

    const response: ResponseInterface = await axios
      .post(`${PAYMENT_URL}/payment/withdrawal`, {
        email,
        amount,
        explanation,
      })

      .then((d) => d.data);

    return res.status(response.status ? 200 : 400).json({
      status: response.status,
      messages: response.status ? ["Referral balance withdrawn successfully"] : ["Referral balance withdrawal failed"],
    });
  } catch (error) {
    console.error("Error in withdrawRefBalance:", error);

    if (axios.isAxiosError(error)) {
      return res.status(502).json({
        status: false,
        errors: ["Payment server error", error.response?.data || error.message],
      });
    }

    return res.status(500).json({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
