import { Request, Response } from "express";
import mongoose from "mongoose";
import Group from "../models/Group";
import Member from "../models/Member";
import Payment from "../models/Payment";
import { createPaymentSchema, updatePaymentSchema } from "../validators/paymentValidators";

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

const createPayment = async (req: Request, res: Response) => {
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

    const validation = createPaymentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid payment data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { memberId, amount, week, month, year } = validation.data;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid member id" });
    }

    const member = await Member.findOne({ _id: memberId, groupId });

    if (!member) {
      return res.status(404).json({ message: "Member not found in this group" });
    }

    const existingPayment = await Payment.findOne({
      groupId,
      memberId,
      week,
      month,
      year,
    });

    if (existingPayment) {
      return res.status(409).json({
        message: "Payment already exists for this member and period",
      });
    }

    const payment = await Payment.create({
      groupId,
      memberId,
      amount,
      week,
      month,
      year,
    });

    return res.status(201).json({
      message: "Payment created successfully",
      payment,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        message: "Payment already exists for this member and period",
      });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

const getPayments = async (req: Request, res: Response) => {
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

    const payments = await Payment
      .find({ groupId })
      .populate("memberId", "name phone collectionOrder")
      .sort({ year: -1, month: -1, week: -1, createdAt: -1 });

    return res.status(200).json({ payments });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

const markPaymentAsPaid = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getStringParam(req, "groupId");
    const paymentId = getStringParam(req, "paymentId");

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!paymentId || !mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({ message: "Invalid payment id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const payment = await Payment.findOne({ _id: paymentId, groupId });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    payment.status = "paid";
    payment.paidAt = new Date();
    await payment.save();

    return res.status(200).json({
      message: "Payment marked as paid",
      payment,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

const updatePayment = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getStringParam(req, "groupId");
    const paymentId = getStringParam(req, "paymentId");

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!paymentId || !mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({ message: "Invalid payment id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const validation = updatePaymentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid payment data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const payment = await Payment.findOne({ _id: paymentId, groupId });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (payment.status !== "pending") {
      return res.status(409).json({ message: "Only pending payments can be updated" });
    }

    const memberId = validation.data.memberId ?? payment.memberId.toString();

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({ message: "Invalid member id" });
    }

    const member = await Member.findOne({ _id: memberId, groupId });

    if (!member) {
      return res.status(404).json({ message: "Member not found in this group" });
    }

    const nextPayment = {
      memberId,
      amount: validation.data.amount ?? payment.amount,
      week: validation.data.week ?? payment.week,
      month: validation.data.month ?? payment.month,
      year: validation.data.year ?? payment.year,
    };

    const duplicatePayment = await Payment.findOne({
      _id: { $ne: paymentId },
      groupId,
      memberId: nextPayment.memberId,
      week: nextPayment.week,
      month: nextPayment.month,
      year: nextPayment.year,
    });

    if (duplicatePayment) {
      return res.status(409).json({
        message: "Payment already exists for this member and period",
      });
    }

    payment.memberId = new mongoose.Types.ObjectId(nextPayment.memberId);
    payment.amount = nextPayment.amount;
    payment.week = nextPayment.week;
    payment.month = nextPayment.month;
    payment.year = nextPayment.year;
    await payment.save();

    return res.status(200).json({
      message: "Payment updated successfully",
      payment,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        message: "Payment already exists for this member and period",
      });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

const deletePayment = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getStringParam(req, "groupId");
    const paymentId = getStringParam(req, "paymentId");

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!paymentId || !mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({ message: "Invalid payment id" });
    }

    const group = await getOwnedGroup(groupId, req.user.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const payment = await Payment.findOne({ _id: paymentId, groupId });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (payment.status !== "pending") {
      return res.status(409).json({ message: "Only pending payments can be deleted" });
    }

    await Payment.deleteOne({ _id: paymentId, groupId });

    return res.status(200).json({ message: "Payment deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

export {
  createPayment,
  deletePayment,
  getPayments,
  markPaymentAsPaid,
  updatePayment,
};
