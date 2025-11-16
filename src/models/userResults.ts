import mongoose, { InferSchemaType } from "mongoose";

interface RefPaid {
  email: string;
  amount: number;
  explanation: string;
}

export const userResultsSchema = new mongoose.Schema({
  startDate: { type: Number, required: true },
  endDate: { type: Number, required: true },
  email: { type: String, required: true },
  username: { type: String, required: false },
  apis: [
    {
      apiName: String,
      resultForPeriod: Number,
      commission: Number,
      refPaid: [
        {
          email: String,
          amount: Number,
          explanation: String,
        },
      ],
      reportDelta: Number,
    },
  ],
  totalCommission: { type: Number, required: true },
  reportType: { type: String, required: true },
});

export type UserResultsSchema = InferSchemaType<typeof userResultsSchema>;

export const UserResults = mongoose.model("userResults", userResultsSchema);
