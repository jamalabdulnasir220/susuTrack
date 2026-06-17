import express from "express";
import { createCollection, getCollections } from "../controllers/collectionControllers";
import { createGroup, getGroup, getGroups, updateGroup } from "../controllers/groupControllers";
import { addMember, deleteMember, getMembers, updateMember } from "../controllers/memberControllers";
import { createPayment, deletePayment, getPayments, markPaymentAsPaid, updatePayment } from "../controllers/paymentControllers";
import { getGroupSummary } from "../controllers/summaryControllers";
import { protect } from "../middlewares/authMiddleware";

const groupRouter = express.Router();

groupRouter
  .route("/")
  .post(protect, createGroup)
  .get(protect, getGroups);

groupRouter
  .route("/:groupId")
  .get(protect, getGroup)
  .patch(protect, updateGroup);

groupRouter
  .route("/:groupId/members")
  .post(protect, addMember)
  .get(protect, getMembers);

groupRouter
  .route("/:groupId/members/:memberId")
  .patch(protect, updateMember)
  .delete(protect, deleteMember);

groupRouter.get("/:groupId/summary", protect, getGroupSummary);

groupRouter
  .route("/:groupId/payments")
  .post(protect, createPayment)
  .get(protect, getPayments);

groupRouter
  .route("/:groupId/payments/:paymentId")
  .patch(protect, updatePayment)
  .delete(protect, deletePayment);

groupRouter.patch("/:groupId/payments/:paymentId/pay", protect, markPaymentAsPaid);

groupRouter
  .route("/:groupId/collections")
  .post(protect, createCollection)
  .get(protect, getCollections);

export default groupRouter;
