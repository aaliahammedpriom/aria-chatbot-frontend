import { axiosPublic } from "@/lib/axios.config";
import {
  LoginRequest,
  LoginResponse,
  PublicHomeResponse,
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
};
