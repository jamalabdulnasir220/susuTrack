import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema({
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
  amountCollected: {
    type: Number,
    required: true,
    min: 0,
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
  collectedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

collectionSchema.index(
  { groupId: 1, memberId: 1, month: 1, year: 1 },
  { unique: true },
);

const Collection = mongoose.model("Collection", collectionSchema);

export default Collection;
