import type { Member } from "../types";

export const currency = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  maximumFractionDigits: 0,
});

export const getMemberName = (member: string | Member) => (
  typeof member === "string" ? "Member" : member.name
);
