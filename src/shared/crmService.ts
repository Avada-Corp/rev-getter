import axios from "axios";
import { CrmStatus } from "./interfaces";
import "dotenv/config";
import { sendMessage } from "../telegram";
import { User } from "../models/user";
import { CRM_URL } from "../all-env";

class CrmService {
  private httpUrls = {
    postNewTgUser: "/newTgUser",
    patchApiAdded: "/updateLeadStatusToApiAdded",
    patchLeadLinked: "/updateLeadStatusToLeadLinked",
    patchLeadStopped: "/updateLeadStatusToLeadStopped",
    patchLeadClosed: "/updateLeadStatusToClosed",
  };

  private CRM_URL = CRM_URL;

  private async updateLeadStatus({
    leadId,
    email,
    crmStatus,
    url,
    exchanges,
    deposit,
  }: {
    leadId: number;
    email: string;
    crmStatus: CrmStatus;
    url: string;
    exchanges?: string[];
    deposit?: string;
  }) {
    const response = await axios.patch<{ status: boolean }>(this.CRM_URL + url, {
      id: leadId,
      exchanges,
      deposit,
    });
    const status = response.data.status;
    sendMessage(`Update status for user ${email} to ${crmStatus} is ${status}`);
    if (status) {
      const userUpdate = await User.findOneAndUpdate(
        { email },
        { crmStatus },
        {
          new: true,
          upsert: true,
        },
      );
      console.info(`Update status for user ${email} to ${crmStatus}`, userUpdate);
    }
    return { status };
  }

  async postNewUser({
    chatId,
    username,
    refLink,
  }: {
    chatId: string;
    username?: string;
    refLink?: string;
  }): Promise<{ status: boolean; leadId: number }> {
    const newUserUrl = this.CRM_URL + this.httpUrls.postNewTgUser;
    return axios
      .post(newUserUrl, {
        chatId,
        username,
        refLink,
      })
      .then((a) => a.data);
  }

  async updateLeadApiAdded(email: string, exchanges: string[], deposit: string): Promise<{ status: boolean }> {
    const { crmStatus, leadId } = (await User.findOne({ email }).lean()) || {};
    console.info("updateLeadApiAdded: ", email, exchanges, deposit, "LEAD ", leadId, crmStatus);
    if (leadId == null || crmStatus === CrmStatus.ClientConnected) {
      return { status: false };
    }
    return await this.updateLeadStatus({
      leadId,
      email,
      crmStatus: CrmStatus.ApiAdded,
      exchanges,
      deposit,
      url: this.httpUrls.patchApiAdded,
    });
  }

  // async updateLeadStopped(email: string): Promise<{ status: boolean }> {
  //   const { leadId } = (await User.findOne({ email }).lean()) || {};
  //   if (leadId == null) {
  //     return { status: false };
  //   }
  //   return await this.updateLeadStatus({
  //     leadId,
  //     email,
  //     crmStatus: CrmStatus.Stopped,
  //     url: this.httpUrls.patchLeadStopped,
  //   });
  // }

  async updateLeadApiStarted(email: string): Promise<{ status: boolean }> {
    const { leadId } = (await User.findOne({ email }).lean()) || {};
    if (leadId == null) {
      return { status: false };
    }
    return await this.updateLeadStatus({
      leadId,
      email,
      crmStatus: CrmStatus.ClientConnected,
      url: this.httpUrls.patchLeadLinked,
    });
  }
}

export const crmService = new CrmService();
