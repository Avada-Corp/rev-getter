import mongoose, { InferSchemaType } from "mongoose";
import { apiSchema } from "./api";
import { privateCommissionSchema } from "./privateCommissions";
import { refPercentSchema } from "./refPercent";

export const userSchema = new mongoose.Schema({
  email: String,
  api: [apiSchema],
  isAllBotsCreated: Boolean,
  isSendRequestForStopBots: Boolean,
  privateCommission: privateCommissionSchema,
  refPercent: Number,
  refLevels: refPercentSchema,
  leadId: Number,
  crmStatus: String,
  commissionType: { type: String, enum: ["weekly", "monthly"] },
  isWeeklyCommission: Boolean,
  isMonthlyCommission: Boolean,
  userRole: { type: String, enum: ["Admin", "SuperAdmin", "Marketing", "QA"] },
  freezePeriod: {
    type: Number,
    default: null,
    min: 1,
    max: 365,
  },
  canWorkOnCredit: {
    type: Boolean,
    default: false,
  },
});

export type UserSchema = InferSchemaType<typeof userSchema>;

export const User = mongoose.model("usersInfo", userSchema);
