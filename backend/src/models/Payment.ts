import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
    index: true,
  },
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Member",
    required: true,
    index: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  week: {
    type: Number,
    required: true,
    min: 1,
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12,
  },
  year: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "paid"],
    default: "pending",
  },
  paidAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

paymentSchema.index(
  { groupId: 1, memberId: 1, week: 1, month: 1, year: 1 },
  { unique: true },
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
