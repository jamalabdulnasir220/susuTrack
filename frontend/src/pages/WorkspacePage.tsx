import { type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import {
  collectionApi,
  getApiError,
  groupApi,
  memberApi,
  paymentApi,
} from "../api";
import { DataList, ListRow, MiniSummary, Notice, Panel } from "../components/ui";
import {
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
import { currency, getMemberName } from "../lib/formatters";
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

type PageKey = "dashboard" | "groups" | "details" | "payments" | "history";

type NavItem = {
  key: PageKey;
  label: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { key: "groups", label: "Groups", icon: <Users size={18} /> },
  { key: "details", label: "Group Details", icon: <CircleDollarSign size={18} /> },
  { key: "payments", label: "Payment Tracking", icon: <CreditCard size={18} /> },
  { key: "history", label: "Collection History", icon: <History size={18} /> },
];

export function WorkspacePage({ user, onLogout }: WorkspacePageProps) {
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
      setSelectedGroup(null);
      setMembers([]);
      setPayments([]);
      setCollections([]);
      setSummary(null);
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

  const selectPage = (page: PageKey) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  const selectGroup = (groupId: string, page: PageKey = activePage) => {
    setSelectedGroupId(groupId);
    setActivePage(page);
    setSidebarOpen(false);
  };

  const createGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving("group");
    setError("");

    try {
      const group = await groupApi.create(groupForm);
      setGroups((current) => [group, ...current]);
      setSelectedGroupId(group._id);
      setActivePage("details");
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

  const pendingPayments = useMemo(() => (
    payments.filter((payment) => payment.status === "pending")
  ), [payments]);

  const selectedGroupMembersCount = selectedGroup?.members.length ?? members.length;

  const renderPage = () => {
    if (activePage === "groups") {
      return (
        <PageSection
          title="Groups"
          eyebrow="Workspace"
          action={(
            <button className="button-secondary" type="button" onClick={() => void refreshGroups()}>
              <RefreshCw size={16} />
              Refresh
            </button>
          )}
        >
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[380px_1fr]">
            <GroupsPanel
              form={groupForm}
              groups={groups}
              saving={saving === "group"}
              selectedGroupId={selectedGroupId}
              onCreate={createGroup}
              onFormChange={setGroupForm}
              onSelect={(groupId) => selectGroup(groupId, "details")}
            />
            <Panel title="All groups" icon={<Users size={18} />}>
              <DataList emptyLabel="No groups">
                {groups.map((group) => (
                  <ListRow
                    key={group._id}
                    title={group.name}
                    subtitle={`${group.contributionFrequency} contributions / ${group.collectionFrequency} collections`}
                  >
                    <span className="font-medium">{currency.format(group.contributionAmount)}</span>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => selectGroup(group._id, "details")}
                      aria-label={`Open ${group.name}`}
                      title={`Open ${group.name}`}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </ListRow>
                ))}
              </DataList>
            </Panel>
          </div>
        </PageSection>
      );
    }

    if (activePage === "details") {
      return (
        <PageSection title="Group Details" eyebrow={selectedGroup?.name ?? "Group"}>
          <WorkspaceHeader
            group={selectedGroup}
            loading={loading}
            month={period.month}
            year={period.year}
            onMonthChange={(month) => setPeriod((current) => ({ ...current, month }))}
            onRefresh={() => void loadGroupWorkspace(selectedGroupId)}
            onYearChange={(year) => setPeriod((current) => ({ ...current, year }))}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <MiniMetric label="Members" value={String(selectedGroupMembersCount)} icon={<Users size={18} />} />
            <MiniMetric label="Contribution" value={currency.format(selectedGroup?.contributionAmount ?? 0)} icon={<CreditCard size={18} />} />
            <MiniMetric label="Collections" value={selectedGroup?.collectionFrequency ?? "-"} icon={<CalendarDays size={18} />} />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.05fr_0.95fr]">
            <MembersPanel
              form={memberForm}
              members={members}
              saving={saving === "member"}
              selectedGroupId={selectedGroupId}
              onCreate={createMember}
              onFormChange={setMemberForm}
            />
            <SummaryPanel paidPayments={paidPayments} summary={summary} />
          </div>
        </PageSection>
      );
    }

    if (activePage === "payments") {
      return (
        <PageSection title="Payment Tracking" eyebrow={selectedGroup?.name ?? "Payments"}>
          <WorkspaceHeader
            group={selectedGroup}
            loading={loading}
            month={period.month}
            year={period.year}
            onMonthChange={(month) => setPeriod((current) => ({ ...current, month }))}
            onRefresh={() => void loadGroupWorkspace(selectedGroupId)}
            onYearChange={(year) => setPeriod((current) => ({ ...current, year }))}
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_0.8fr]">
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
            <Panel title="Pending payments" icon={<Clock3 size={18} />}>
              <div className="grid grid-cols-2 gap-3">
                <MiniSummary label="Pending" value={currency.format(summary?.totals.pending ?? 0)} />
                <MiniSummary label="Records" value={String(pendingPayments.length)} />
              </div>
              <DataList emptyLabel="No pending payments">
                {pendingPayments.map((payment) => (
                  <ListRow
                    key={payment._id}
                    title={getMemberName(payment.memberId)}
                    subtitle={`Week ${payment.week}, ${payment.month}/${payment.year}`}
                  >
                    <span className="font-medium">{currency.format(payment.amount)}</span>
                    <button
                      className="button-compact"
                      type="button"
                      onClick={() => void markPaid(payment._id)}
                      disabled={saving === payment._id}
                    >
                      Pay
                    </button>
                  </ListRow>
                ))}
              </DataList>
            </Panel>
          </div>
        </PageSection>
      );
    }

    if (activePage === "history") {
      return (
        <PageSection title="Collection History" eyebrow={selectedGroup?.name ?? "Collections"}>
          <WorkspaceHeader
            group={selectedGroup}
            loading={loading}
            month={period.month}
            year={period.year}
            onMonthChange={(month) => setPeriod((current) => ({ ...current, month }))}
            onRefresh={() => void loadGroupWorkspace(selectedGroupId)}
            onYearChange={(year) => setPeriod((current) => ({ ...current, year }))}
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1fr]">
            <CollectionsPanel
              collections={collections}
              form={collectionForm}
              members={members}
              saving={saving === "collection"}
              selectedGroupId={selectedGroupId}
              onCreate={createCollection}
              onFormChange={setCollectionForm}
            />
            <Panel title="History" icon={<History size={18} />}>
              <DataList emptyLabel="No collection history">
                {collections.map((collection) => (
                  <ListRow
                    key={collection._id}
                    title={getMemberName(collection.memberId)}
                    subtitle={`${collection.month}/${collection.year} / ${new Date(collection.collectedAt).toLocaleDateString()}`}
                  >
                    <span className="font-medium">{currency.format(collection.amountCollected)}</span>
                  </ListRow>
                ))}
              </DataList>
            </Panel>
          </div>
        </PageSection>
      );
    }

    return (
      <PageSection
        title="Dashboard"
        eyebrow={selectedGroup?.name ?? "Overview"}
        action={(
          <div className="flex flex-wrap gap-2">
            <button className="button-secondary" type="button" onClick={() => selectPage("groups")}>
              <Plus size={16} />
              Group
            </button>
            <button className="button-secondary" type="button" onClick={() => selectPage("payments")}>
              <CreditCard size={16} />
              Payment
            </button>
            <button className="button-secondary" type="button" onClick={() => selectPage("history")}>
              <History size={16} />
              History
            </button>
          </div>
        )}
      >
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

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.85fr]">
          <SummaryPanel paidPayments={paidPayments} summary={summary} />
          <Panel title="Workspace statistics" icon={<LayoutDashboard size={18} />}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <MiniSummary label="Groups" value={String(groups.length)} />
              <MiniSummary label="Members" value={String(summary?.totals.members ?? members.length)} />
              <MiniSummary label="Paid members" value={String(summary?.paymentStatus.paidMemberCount ?? 0)} />
              <MiniSummary label="Unpaid members" value={String(summary?.paymentStatus.unpaidMemberCount ?? 0)} />
            </div>
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="section-label">Next collection</p>
              <p className="mt-2 font-medium">{summary?.nextMemberToCollect?.name ?? "None"}</p>
              <p className="text-sm text-slate-500">
                {summary?.nextMemberToCollect
                  ? `Order #${summary.nextMemberToCollect.collectionOrder}`
                  : "Collection cycle complete"}
              </p>
            </div>
          </Panel>
        </div>
      </PageSection>
    );
  };

  return (
    <main className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <TopNav
        activePage={activePage}
        groups={groups}
        navItems={navItems}
        selectedGroupId={selectedGroupId}
        user={user}
        onLogout={onLogout}
        onMenu={() => setSidebarOpen(true)}
        onNavigate={selectPage}
        onSelectGroup={(groupId) => selectGroup(groupId, activePage)}
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[292px_1fr]">
        <Sidebar
          activePage={activePage}
          groups={groups}
          navItems={navItems}
          open={sidebarOpen}
          selectedGroupId={selectedGroupId}
          onClose={() => setSidebarOpen(false)}
          onNavigate={selectPage}
          onSelectGroup={(groupId) => selectGroup(groupId, "details")}
        />

        <section className="min-w-0 space-y-4">
          {activePage !== "dashboard" && error && <Notice tone="danger">{error}</Notice>}
          {renderPage()}
        </section>
      </div>
    </main>
  );
}

function TopNav({
  activePage,
  groups,
  navItems,
  selectedGroupId,
  user,
  onLogout,
  onMenu,
  onNavigate,
  onSelectGroup,
}: {
  activePage: PageKey;
  groups: Group[];
  navItems: NavItem[];
  selectedGroupId: string;
  user: User;
  onLogout: () => void;
  onMenu: () => void;
  onNavigate: (page: PageKey) => void;
  onSelectGroup: (groupId: string) => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button className="icon-button lg:hidden" type="button" onClick={onMenu} aria-label="Open menu" title="Open menu">
            <Menu size={18} />
          </button>
          <div className="grid size-10 place-items-center rounded-lg bg-emerald-600 text-white shadow-sm">
            <CircleDollarSign size={22} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">SusuTrack</p>
            <p className="truncate text-sm text-slate-500">{user.name}</p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold transition ${
                activePage === item.key
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-emerald-50 hover:text-slate-950"
              }`}
              type="button"
              onClick={() => onNavigate(item.key)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <select
            className="input hidden w-44 md:block"
            value={selectedGroupId}
            onChange={(event) => onSelectGroup(event.target.value)}
            disabled={groups.length === 0}
            aria-label="Select group"
          >
            <option value="">No group</option>
            {groups.map((group) => (
              <option key={group._id} value={group._id}>{group.name}</option>
            ))}
          </select>
          <button className="icon-button" type="button" onClick={onLogout} aria-label="Logout" title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

function Sidebar({
  activePage,
  groups,
  navItems,
  open,
  selectedGroupId,
  onClose,
  onNavigate,
  onSelectGroup,
}: {
  activePage: PageKey;
  groups: Group[];
  navItems: NavItem[];
  open: boolean;
  selectedGroupId: string;
  onClose: () => void;
  onNavigate: (page: PageKey) => void;
  onSelectGroup: (groupId: string) => void;
}) {
  return (
    <>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          type="button"
          onClick={onClose}
          aria-label="Close menu"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r border-slate-200 bg-white p-4 shadow-xl transition-transform lg:sticky lg:top-[77px] lg:z-0 lg:h-[calc(100vh-97px)] lg:w-auto lg:translate-x-0 lg:rounded-lg lg:border lg:shadow-sm lg:ring-1 lg:ring-slate-100 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <p className="font-semibold">Navigation</p>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close menu" title="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Sidebar navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${
                activePage === item.key
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              }`}
              type="button"
              onClick={() => onNavigate(item.key)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <p className="section-label">Groups</p>
            <span className="badge">{groups.length}</span>
          </div>
          <div className="space-y-2">
            {groups.map((group) => (
              <button
                key={group._id}
                className={`group-row ${group._id === selectedGroupId ? "group-row-active" : ""}`}
                type="button"
                onClick={() => onSelectGroup(group._id)}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{group.name}</span>
                  <span className="text-sm text-slate-500">{currency.format(group.contributionAmount)}</span>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
            {groups.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-sm text-slate-500">
                No groups
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function PageSection({
  action,
  children,
  eyebrow,
  title,
}: {
  action?: ReactNode;
  children: ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-label">{eyebrow}</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">{title}</h1>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function MiniMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className="grid size-9 place-items-center rounded-md bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100">{icon}</span>
      </div>
      <p className="mt-2 truncate text-xl font-semibold capitalize">{value}</p>
    </div>
  );
}
