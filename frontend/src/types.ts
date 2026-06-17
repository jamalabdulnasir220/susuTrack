export type Frequency = "weekly" | "biweekly" | "monthly";
export type Role = "admin" | "user";
export type PaymentStatus = "pending" | "paid";

export type User = {
  id: string;
  name: string;
  phone: string;
  role: Role;
};

export type Group = {
  _id: string;
  name: string;
  createdBy: string;
  contributionAmount: number;
  contributionFrequency: Frequency;
  collectionFrequency: Frequency;
  startDate: string;
  members: string[] | Member[];
  createdAt?: string;
  updatedAt?: string;
};

export type Member = {
  _id: string;
  groupId: string;
  name: string;
  phone: string;
  collectionOrder: number;
  hasCollected: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type Payment = {
  _id: string;
  groupId: string;
  memberId: string | Member;
  amount: number;
  week: number;
  month: number;
  year: number;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Collection = {
  _id: string;
  groupId: string;
  memberId: string | Member;
  amountCollected: number;
  month: number;
  year: number;
  collectedAt: string;
  createdAt?: string;
  updatedAt?: string;
};

export type Summary = {
  group: {
    id: string;
    name: string;
    contributionAmount: number;
    contributionFrequency: Frequency;
    collectionFrequency: Frequency;
    startDate: string;
  };
  period: {
    month: number;
    year: number;
  };
  totals: {
    members: number;
    expectedContribution: number;
    paid: number;
    pending: number;
    collected: number;
  };
  paymentStatus: {
    paidMemberCount: number;
    unpaidMemberCount: number;
    pendingPaymentCount: number;
  };
  unpaidMembers: Member[];
  pendingPayments: Payment[];
  collections: Collection[];
  nextMemberToCollect: Member | null;
};

export type LoginPayload = {
  phone: string;
  password: string;
};

export type RegisterPayload = LoginPayload & {
  name: string;
  role?: Role;
};

export type CreateGroupPayload = {
  name: string;
  contributionAmount: number;
  contributionFrequency: Frequency;
  collectionFrequency: Frequency;
  startDate: string;
};

export type CreateMemberPayload = {
  name: string;
  phone: string;
  collectionOrder: number;
};

export type CreatePaymentPayload = {
  memberId: string;
  amount: number;
  week: number;
  month: number;
  year: number;
};

export type CreateCollectionPayload = {
  memberId: string;
  amountCollected: number;
  month: number;
  year: number;
};
