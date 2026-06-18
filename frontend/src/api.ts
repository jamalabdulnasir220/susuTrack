import axios from "axios";
import type {
  Collection,
  CreateCollectionPayload,
  CreateGroupPayload,
  CreateMemberPayload,
  CreatePaymentPayload,
  Group,
  LoginPayload,
  Member,
  Payment,
  RegisterPayload,
  Summary,
  User,
} from "./types";

const tokenKey = "susutrack_token";
const userKey = "susutrack_user";

export const api = axios.create({
  baseURL: location.hostname !== "localhost" ? import.meta.env.VITE_API_URL : "http://localhost:5000/api",
});

export const setStoredSession = (token: string, user: User) => {
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(userKey, JSON.stringify(user));
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
};

export const clearStoredSession = () => {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
  delete api.defaults.headers.common.Authorization;
};

export const getStoredSession = () => {
  const token = localStorage.getItem(tokenKey);
  const rawUser = localStorage.getItem(userKey);

  if (!token || !rawUser) {
    return null;
  }

  try {
    const user = JSON.parse(rawUser) as User;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    return { token, user };
  } catch {
    clearStoredSession();
    return null;
  }
};

export const getApiError = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  return "Something went wrong";
};

type AuthResponse = {
  message: string;
  token: string;
  user: User;
};

export const authApi = {
  login: async (payload: LoginPayload) => {
    const response = await api.post<AuthResponse>("/auth/login", payload);
    return response.data;
  },
  register: async (payload: RegisterPayload) => {
    const response = await api.post<{ message: string; user: User }>("/auth/register", payload);
    return response.data;
  },
};

export const groupApi = {
  list: async () => {
    const response = await api.get<{ groups: Group[] }>("/groups");
    return response.data.groups;
  },
  get: async (groupId: string) => {
    const response = await api.get<{ group: Group }>(`/groups/${groupId}`);
    return response.data.group;
  },
  create: async (payload: CreateGroupPayload) => {
    const response = await api.post<{ group: Group }>("/groups", payload);
    return response.data.group;
  },
  summary: async (groupId: string, month: number, year: number) => {
    const response = await api.get<Summary>(`/groups/${groupId}/summary`, {
      params: { month, year },
    });
    return response.data;
  },
};

export const memberApi = {
  list: async (groupId: string) => {
    const response = await api.get<{ members: Member[] }>(`/groups/${groupId}/members`);
    return response.data.members;
  },
  create: async (groupId: string, payload: CreateMemberPayload) => {
    const response = await api.post<{ member: Member }>(`/groups/${groupId}/members`, payload);
    return response.data.member;
  },
};

export const paymentApi = {
  list: async (groupId: string) => {
    const response = await api.get<{ payments: Payment[] }>(`/groups/${groupId}/payments`);
    return response.data.payments;
  },
  create: async (groupId: string, payload: CreatePaymentPayload) => {
    const response = await api.post<{ payment: Payment }>(`/groups/${groupId}/payments`, payload);
    return response.data.payment;
  },
  markPaid: async (groupId: string, paymentId: string) => {
    const response = await api.patch<{ payment: Payment }>(`/groups/${groupId}/payments/${paymentId}/pay`);
    return response.data.payment;
  },
};

export const collectionApi = {
  list: async (groupId: string) => {
    const response = await api.get<{ collections: Collection[] }>(`/groups/${groupId}/collections`);
    return response.data.collections;
  },
  create: async (groupId: string, payload: CreateCollectionPayload) => {
    const response = await api.post<{ collection: Collection }>(`/groups/${groupId}/collections`, payload);
    return response.data.collection;
  },
};
