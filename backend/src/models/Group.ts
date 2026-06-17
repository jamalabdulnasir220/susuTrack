import mongoose from "mongoose";

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  contributionAmount: {
    type: Number,
    required: true,
  },
  contributionFrequency: {
    type: String,
    enum: ["weekly", "biweekly", "monthly"],
    required: true,
  },
  collectionFrequency: {
    type: String,
    enum: ["weekly", "biweekly", "monthly"],
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  members: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
    },
  ],
}, { timestamps: true });

const Group = mongoose.model("Group", groupSchema);

export default Group;
