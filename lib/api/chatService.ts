import { axiosPrivate, axiosPublic } from "@/lib/axios.config";
import {
  ChatMessage,
  DashboardResponse,
  LoginRequest,
  LoginResponse,
  PublicHomeResponse,
  SendChatRequest,
  SendChatResponse,
} from "@/lib/types/api";

export const chatService = {
  async getPublicHome(): Promise<PublicHomeResponse> {
    const response = await axiosPublic.get<PublicHomeResponse>("/api/public/home");
    return response.data;
  },

  async login(payload: LoginRequest): Promise<LoginResponse> {
    const response = await axiosPublic.post<LoginResponse>(
      "/api/auth/login",
      payload
    );
    return response.data;
  },

  async getDashboard(): Promise<DashboardResponse> {
    const response = await axiosPrivate.get<DashboardResponse>("/api/dashboard");
    return response.data;
  },

  async getMessages(): Promise<ChatMessage[]> {
    const response = await axiosPrivate.get<ChatMessage[]>("/api/messages");
    return response.data;
  },

  async sendMessage(payload: SendChatRequest): Promise<SendChatResponse> {
    const response = await axiosPrivate.post<SendChatResponse>(
      "/api/chat",
      payload
    );
    return response.data;
  },
};
