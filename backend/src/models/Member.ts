import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  collectionOrder: {
    type: Number,
    required: true,
  },
  hasCollected: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

memberSchema.index({ groupId: 1, phone: 1 }, { unique: true });
memberSchema.index({ groupId: 1, collectionOrder: 1 }, { unique: true });

const Member = mongoose.model("Member", memberSchema);

export default Member;
