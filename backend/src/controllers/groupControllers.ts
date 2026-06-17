import { Request, Response } from "express";
import mongoose from "mongoose";
import Group from "../models/Group";
import { createGroupSchema, updateGroupSchema } from "../validators/groupValidators";

const getGroupIdParam = (req: Request) => {
  const { groupId } = req.params;
  return typeof groupId === "string" ? groupId : null;
};

const getOwnedGroup = async (groupId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return null;
  }

  return Group.findOne({ _id: groupId, createdBy: userId });
};

const createGroup = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const validation = createGroupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid group data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const group = await Group.create({
      ...validation.data,
      createdBy: req.user.id,
      members: [],
    });

    return res.status(201).json({
      message: "Group created successfully",
      group,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

const getGroups = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groups = await Group
      .find({ createdBy: req.user.id })
      .sort({ createdAt: -1 });

    return res.status(200).json({ groups });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

const getGroup = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getGroupIdParam(req);

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    const group = await Group
      .findOne({ _id: groupId, createdBy: req.user.id })
      .populate("members", "name phone collectionOrder hasCollected");

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    return res.status(200).json({ group });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

const updateGroup = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication is required" });
    }

    const groupId = getGroupIdParam(req);

    if (!groupId) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({ message: "Invalid group id" });
    }

    const validation = updateGroupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Invalid group data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const group = await Group.findOneAndUpdate(
      { _id: groupId, createdBy: req.user.id },
      validation.data,
      { new: true, runValidators: true },
    ).populate("members", "name phone collectionOrder hasCollected");

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    return res.status(200).json({
      message: "Group updated successfully",
      group,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

export { createGroup, getGroup, getGroups, updateGroup };
