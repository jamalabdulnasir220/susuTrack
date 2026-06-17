import { Request, Response } from "express";
import mongoose from "mongoose";
import Collection from "../models/Collection";
import Group from "../models/Group";
import Member from "../models/Member";
import Payment from "../models/Payment";
import { summaryPeriodSchema } from "../validators/summaryValidators";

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

const getPeriodFromQuery = (req: Request) => {
  const now = new Date();
  const month = typeof req.query.month === "string"
    ? req.query.month
    : String(now.getUTCMonth() + 1);
  const year = typeof req.query.year === "string"
    ? req.query.year
    : String(now.getUTCFullYear());

  return summaryPeriodSchema.safeParse({ month, year });
};

const getDocumentId = (value: unknown) => {
  if (typeof value === "object" && value !== null && "_id" in value) {
    return String((value as { _id: unknown })._id);
  }

  return String(value);
};

const getGroupSummary = async (req: Request, res: Response) => {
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

    const periodValidation = getPeriodFromQuery(req);

    if (!periodValidation.success) {
      return res.status(400).json({
        message: "Invalid summary period",
        errors: periodValidation.error.flatten().fieldErrors,
      });
    }

    const { month, year } = periodValidation.data;
    const members = await Member
      .find({ groupId })
      .sort({ collectionOrder: 1 });
    const payments = await Payment.find({ groupId, month, year });
    const collections = await Collection
      .find({ groupId, month, year })
      .populate("memberId", "name phone collectionOrder hasCollected")
      .sort({ collectedAt: -1 });

    const paidPayments = payments.filter((payment) => payment.status === "paid");
    const pendingPayments = payments.filter((payment) => payment.status === "pending");
    const paidMemberIds = new Set(paidPayments.map((payment) => payment.memberId.toString()));
    const collectedMemberIds = new Set(collections.map((collection) => (
      getDocumentId(collection.memberId)
    )));
    const unpaidMembers = members.filter((member) => !paidMemberIds.has(member._id.toString()));
    const nextMemberToCollect = members.find((member) => (
      !collectedMemberIds.has(member._id.toString())
    )) ?? null;
    const totalPaid = paidPayments.reduce((total, payment) => total + payment.amount, 0);
    const totalPending = pendingPayments.reduce((total, payment) => total + payment.amount, 0);
    const totalCollected = collections.reduce((total, collection) => (
      total + collection.amountCollected
    ), 0);
    const totalExpectedContribution = members.length * group.contributionAmount;

    return res.status(200).json({
      group: {
        id: group._id,
        name: group.name,
        contributionAmount: group.contributionAmount,
        contributionFrequency: group.contributionFrequency,
        collectionFrequency: group.collectionFrequency,
        startDate: group.startDate,
      },
      period: {
        month,
        year,
      },
      totals: {
        members: members.length,
        expectedContribution: totalExpectedContribution,
        paid: totalPaid,
        pending: totalPending,
        collected: totalCollected,
      },
      paymentStatus: {
        paidMemberCount: paidMemberIds.size,
        unpaidMemberCount: unpaidMembers.length,
        pendingPaymentCount: pendingPayments.length,
      },
      unpaidMembers,
      pendingPayments,
      collections,
      nextMemberToCollect,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

export { getGroupSummary };
