import { Request, Response } from "express";
import mongoose from "mongoose";
import Collection from "../models/Collection";
import Group from "../models/Group";
import Member from "../models/Member";
import Payment from "../models/Payment";
import { createMemberSchema, updateMemberSchema } from "../validators/memberValidators";

const getOwnedGroup = async (groupId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return null;
  }

  return Group.findOne({ _id: groupId, createdBy: userId });
};

const getGroupIdParam = (req: Request) => {
  const { groupId } = req.params;
  return typeof groupId === "string" ? groupId : null;
};

const getMemberIdParam = (req: Request) => {
  const { memberId } = req.params;
  return typeof memberId === "string" ? memberId : null;
};

const addMember = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getGroupIdParam(req);

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const validation = createMemberSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid member data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { name, phone, collectionOrder } = validation.data;
    const duplicateMember = await Member.findOne({
      groupId,
      $or: [
        { phone },
        { collectionOrder },
      ],
    });

    if (duplicateMember?.phone === phone) {
      return res.status(409).json({ message: "Phone number already exists in this group" });
    }

    if (duplicateMember?.collectionOrder === collectionOrder) {
      return res.status(409).json({ message: "Collection order already exists in this group" });
    }

    const member = await Member.create({
      groupId,
      name,
      phone,
      collectionOrder,
    });

    group.members.push(member._id);
    await group.save();

    return res.status(201).json({
      message: "Member added successfully",
      member,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({ message: "Member already exists in this group" });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

const getMembers = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getGroupIdParam(req);

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const members = await Member
      .find({ groupId })
      .sort({ collectionOrder: 1 });

    return res.status(200).json({ members });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

const updateMember = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getGroupIdParam(req);
    const memberId = getMemberIdParam(req);

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!memberId || !mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid member id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const validation = updateMemberSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid member data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const existingMember = await Member.findOne({ _id: memberId, groupId });

    if (!existingMember) {
      return res.status(404).json({ message: "Member not found" });
    }

    const { phone, collectionOrder } = validation.data;
    const duplicateChecks = [];

    if (phone) {
      duplicateChecks.push({ phone });
    }

    if (collectionOrder) {
      duplicateChecks.push({ collectionOrder });
    }

    if (duplicateChecks.length > 0) {
      const duplicateMember = await Member.findOne({
        _id: { $ne: memberId },
        groupId,
        $or: duplicateChecks,
      });

      if (duplicateMember?.phone === phone) {
        return res.status(409).json({ message: "Phone number already exists in this group" });
      }

      if (duplicateMember?.collectionOrder === collectionOrder) {
        return res.status(409).json({ message: "Collection order already exists in this group" });
      }
    }

    const member = await Member.findOneAndUpdate(
      { _id: memberId, groupId },
      validation.data,
      { new: true, runValidators: true },
    );

    return res.status(200).json({
      message: "Member updated successfully",
      member,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({ message: "Member already exists in this group" });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

const deleteMember = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getGroupIdParam(req);
    const memberId = getMemberIdParam(req);

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!memberId || !mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid member id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const member = await Member.findOne({ _id: memberId, groupId });

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    const [paymentCount, collectionCount] = await Promise.all([
      Payment.countDocuments({ groupId, memberId }),
      Collection.countDocuments({ groupId, memberId }),
    ]);

    if (paymentCount > 0 || collectionCount > 0) {
      return res.status(409).json({
        message: "Cannot delete a member with payment or collection history",
        paymentCount,
        collectionCount,
      });
    }

    await Member.deleteOne({ _id: memberId, groupId });
    await Group.updateOne(
      { _id: groupId },
      { $pull: { members: memberId } },
    );

    return res.status(200).json({ message: "Member deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

export { addMember, deleteMember, getMembers, updateMember };
