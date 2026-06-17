import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  collectionApi,
  getApiError,
  groupApi,
  memberApi,
  paymentApi,
} from "../api";
import { Notice } from "../components/ui";
import {
  AppHeader,
  CollectionsPanel,
  GroupsPanel,
  MembersPanel,
  PaymentsPanel,
  StatsGrid,
  SummaryPanel,
  WorkspaceHeader,
} from "../components/workspace";
import {
  blankCollection,
  blankGroup,
  blankMember,
  blankPayment,
  currentMonth,
  currentYear,
} from "../lib/constants";
import type {
  Collection,
  CreateCollectionPayload,
  CreateGroupPayload,
  CreateMemberPayload,
  CreatePaymentPayload,
  Group,
  Member,
  Payment,
  Summary,
  User,
} from "../types";

type WorkspacePageProps = {
  user: User;
  onLogout: () => void;
};

export function WorkspacePage({ user, onLogout }: WorkspacePageProps) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [period, setPeriod] = useState({ month: currentMonth, year: currentYear });
  const [groupForm, setGroupForm] = useState<CreateGroupPayload>(blankGroup);
  const [memberForm, setMemberForm] = useState<CreateMemberPayload>(blankMember);
  const [paymentForm, setPaymentForm] = useState<CreatePaymentPayload>(blankPayment);
  const [collectionForm, setCollectionForm] = useState<CreateCollectionPayload>(blankCollection);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const refreshGroups = useCallback(async () => {
    setError("");

    try {
      const nextGroups = await groupApi.list();
      setGroups(nextGroups);
      setSelectedGroupId((current) => current || nextGroups[0]?._id || "");
    } catch (apiError) {
      setError(getApiError(apiError));
    }
  }, []);

  const loadGroupWorkspace = useCallback(async (groupId: string) => {
    if (!groupId) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [group, nextMembers, nextPayments, nextCollections, nextSummary] = await Promise.all([
        groupApi.get(groupId),
        memberApi.list(groupId),
        paymentApi.list(groupId),
        collectionApi.list(groupId),
        groupApi.summary(groupId, period.month, period.year),
      ]);

      setSelectedGroup(group);
      setMembers(nextMembers);
      setPayments(nextPayments);
      setCollections(nextCollections);
      setSummary(nextSummary);

      const firstMemberId = nextMembers[0]?._id ?? "";
      setPaymentForm((current) => ({
        ...current,
        memberId: current.memberId || firstMemberId,
        amount: group.contributionAmount,
        month: period.month,
        year: period.year,
      }));
      setCollectionForm((current) => ({
        ...current,
        memberId: current.memberId || firstMemberId,
        amountCollected: group.contributionAmount * nextMembers.length,
        month: period.month,
        year: period.year,
      }));
    } catch (apiError) {
      setError(getApiError(apiError));
    } finally {
      setLoading(false);
    }
  }, [period.month, period.year]);

  useEffect(() => {
    queueMicrotask(() => {
      void refreshGroups();
    });
  }, [refreshGroups]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadGroupWorkspace(selectedGroupId);
    });
  }, [loadGroupWorkspace, selectedGroupId]);

  const createGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving("group");
    setError("");

    try {
      const group = await groupApi.create(groupForm);
      setGroups((current) => [group, ...current]);
      setSelectedGroupId(group._id);
      setGroupForm(blankGroup);
    } catch (apiError) {
      setError(getApiError(apiError));
    } finally {
      setSaving("");
    }
  };

  const createMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedGroupId) {
      return;
    }

    setSaving("member");
    setError("");

    try {
      await memberApi.create(selectedGroupId, memberForm);
      setMemberForm({ ...blankMember, collectionOrder: memberForm.collectionOrder + 1 });
      await loadGroupWorkspace(selectedGroupId);
    } catch (apiError) {
      setError(getApiError(apiError));
    } finally {
      setSaving("");
    }
  };

  const createPayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedGroupId) {
      return;
    }

    setSaving("payment");
    setError("");

    try {
      await paymentApi.create(selectedGroupId, paymentForm);
      await loadGroupWorkspace(selectedGroupId);
    } catch (apiError) {
      setError(getApiError(apiError));
    } finally {
      setSaving("");
    }
  };

  const markPaid = async (paymentId: string) => {
    if (!selectedGroupId) {
      return;
    }

    setSaving(paymentId);
    setError("");

    try {
      await paymentApi.markPaid(selectedGroupId, paymentId);
      await loadGroupWorkspace(selectedGroupId);
    } catch (apiError) {
      setError(getApiError(apiError));
    } finally {
      setSaving("");
    }
  };

  const createCollection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedGroupId) {
      return;
    }

    setSaving("collection");
    setError("");

    try {
      await collectionApi.create(selectedGroupId, collectionForm);
      await loadGroupWorkspace(selectedGroupId);
    } catch (apiError) {
      setError(getApiError(apiError));
    } finally {
      setSaving("");
    }
  };

  const paidPayments = useMemo(() => (
    payments.filter((payment) => payment.status === "paid")
  ), [payments]);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <AppHeader user={user} onLogout={onLogout} />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          <GroupsPanel
            form={groupForm}
            groups={groups}
            saving={saving === "group"}
            selectedGroupId={selectedGroupId}
            onCreate={createGroup}
            onFormChange={setGroupForm}
            onSelect={setSelectedGroupId}
          />
        </aside>

        <section className="space-y-4">
          <WorkspaceHeader
            group={selectedGroup}
            loading={loading}
            month={period.month}
            year={period.year}
            onMonthChange={(month) => setPeriod((current) => ({ ...current, month }))}
            onRefresh={() => void loadGroupWorkspace(selectedGroupId)}
            onYearChange={(year) => setPeriod((current) => ({ ...current, year }))}
          />

          {error && <Notice tone="danger">{error}</Notice>}

          <StatsGrid summary={summary} />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <MembersPanel
              form={memberForm}
              members={members}
              saving={saving === "member"}
              selectedGroupId={selectedGroupId}
              onCreate={createMember}
              onFormChange={setMemberForm}
            />
            <PaymentsPanel
              form={paymentForm}
              members={members}
              payments={payments}
              savingKey={saving}
              selectedGroupId={selectedGroupId}
              onCreate={createPayment}
              onFormChange={setPaymentForm}
              onMarkPaid={(paymentId) => void markPaid(paymentId)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[0.9fr_1.1fr]">
            <CollectionsPanel
              collections={collections}
              form={collectionForm}
              members={members}
              saving={saving === "collection"}
              selectedGroupId={selectedGroupId}
              onCreate={createCollection}
              onFormChange={setCollectionForm}
            />
            <SummaryPanel paidPayments={paidPayments} summary={summary} />
          </div>
        </section>
      </div>
    </main>
  );
}
