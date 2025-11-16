import mongoose, { InferSchemaType } from "mongoose";

export const privateCommissionSchema = new mongoose.Schema({
  percent: Number,
  absolute: Number,
});

export type PrivateCommissionSchema = InferSchemaType<typeof privateCommissionSchema>;

// export const Commission = mongoose.model("privatecommission", privateCommissionSchema);
