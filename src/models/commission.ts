import mongoose, { InferSchemaType } from "mongoose";

export const commissionSchema = new mongoose.Schema({
  depo_min: Number,
  depo_max: Number,
  commission_percent: Number,
});

export type CommissionSchema = InferSchemaType<typeof commissionSchema>;

export const Commission = mongoose.model("commission", commissionSchema);
