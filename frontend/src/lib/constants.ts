import type {
  CreateCollectionPayload,
  CreateGroupPayload,
  CreateMemberPayload,
  CreatePaymentPayload,
} from "../types";

export const today = new Date();
export const currentMonth = today.getUTCMonth() + 1;
export const currentYear = today.getUTCFullYear();

export const blankGroup: CreateGroupPayload = {
  name: "",
  contributionAmount: 100,
  contributionFrequency: "monthly",
  collectionFrequency: "monthly",
  startDate: today.toISOString().slice(0, 10),
};

export const blankMember: CreateMemberPayload = {
  name: "",
  phone: "",
  collectionOrder: 1,
};

export const blankPayment: CreatePaymentPayload = {
  memberId: "",
  amount: 100,
  week: 1,
  month: currentMonth,
  year: currentYear,
};

export const blankCollection: CreateCollectionPayload = {
  memberId: "",
  amountCollected: 100,
  month: currentMonth,
  year: currentYear,
};
