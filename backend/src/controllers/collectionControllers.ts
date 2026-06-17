import { Request, Response } from "express";
import mongoose from "mongoose";
import Collection from "../models/Collection";
import Group from "../models/Group";
import Member from "../models/Member";
import Payment from "../models/Payment";
import { createCollectionSchema } from "../validators/collectionValidators";

const getStringParam = (req: Request, name: string) => {
  const value = req.params[name];
  return typeof value === "string" ? value : null;
};

const getOwnedGroup = async (groupId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return null;
  }

  return Group.findOne({ _id: groupId, createdBy: userId });
};

const getPaidMemberCoverage = async (groupId: string, month: number, year: number) => {
  const members = await Member.find({ groupId }).select("_id");

  if (members.length === 0) {
    return {
      isComplete: false,
      memberCount: 0,
      paidMemberCount: 0,
    };
  }

  const paidMemberIds = await Payment.distinct("memberId", {
    groupId,
    month,
    year,
    status: "paid",
  });

  const paidMemberIdSet = new Set(paidMemberIds.map((id) => id.toString()));
  const paidMemberCount = members.filter((member) => (
    paidMemberIdSet.has(member._id.toString())
  )).length;

  return {
    isComplete: paidMemberCount === members.length,
    memberCount: members.length,
    paidMemberCount,
  };
};

const createCollection = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getStringParam(req, "groupId");

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const validation = createCollectionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid collection data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { memberId, amountCollected, month, year } = validation.data;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid member id" });
    }

    const member = await Member.findOne({ _id: memberId, groupId });

    if (!member) {
      return res.status(404).json({ message: "Member not found in this group" });
    }

    const existingCollection = await Collection.findOne({
      groupId,
      memberId,
      month,
      year,
    });

    if (existingCollection) {
      return res.status(409).json({
        message: "Collection already exists for this member and period",
      });
    }

    const paidCoverage = await getPaidMemberCoverage(groupId, month, year);

    if (paidCoverage.memberCount === 0) {
      return res.status(400).json({ message: "Cannot record a collection for a group with no members" });
    }

    if (!paidCoverage.isComplete) {
      return res.status(400).json({
        message: "All group members must have paid before a collection can be recorded",
        paidMemberCount: paidCoverage.paidMemberCount,
        memberCount: paidCoverage.memberCount,
      });
    }

    const collection = await Collection.create({
      groupId,
      memberId,
      amountCollected,
      month,
      year,
    });

    member.hasCollected = true;
    await member.save();

    return res.status(201).json({
      message: "Collection recorded successfully",
      collection,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        message: "Collection already exists for this member and period",
      });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

const getCollections = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getStringParam(req, "groupId");

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const collections = await Collection
      .find({ groupId })
      .populate("memberId", "name phone collectionOrder hasCollected")
      .sort({ year: -1, month: -1, collectedAt: -1 });

    return res.status(200).json({ collections });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

export { createCollection, getCollections };
