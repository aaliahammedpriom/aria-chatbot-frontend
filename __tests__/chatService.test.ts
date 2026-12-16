import { chatService } from "@/lib/api/chatService";
import { axiosPrivate, axiosPublic } from "@/lib/axios.config";

jest.mock("@/lib/axios.config", () => ({
  axiosPublic: {
    get: jest.fn(),
    post: jest.fn(),
  },
  axiosPrivate: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe("chatService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("fetches public home data from /api/public/home", async () => {
    const mockHome = {
      title: "Meet Aria",
      tagline: "Fast answers",
      features: [],
      stats: [],
      announcements: [],
    };
    (axiosPublic.get as jest.Mock).mockResolvedValueOnce({ data: mockHome });

    const result = await chatService.getPublicHome();
    expect(axiosPublic.get).toHaveBeenCalledWith("/api/public/home");
    expect(result).toEqual(mockHome);
  });

  it("logs in via /api/auth/login and returns token", async () => {
    (axiosPublic.post as jest.Mock).mockResolvedValueOnce({
      data: { token: "test-token" },
    });

    const result = await chatService.login({
      username: "candidate-priom",
      password: "password123",
    });

    expect(axiosPublic.post).toHaveBeenCalledWith("/api/auth/login", {
      username: "candidate-priom",
      password: "password123",
    });
    expect(result.token).toBe("test-token");
  });

  it("sends chat message via /api/chat", async () => {
    (axiosPrivate.post as jest.Mock).mockResolvedValueOnce({
      data: { reply: "Hello there!" },
    });

    const result = await chatService.sendMessage({ message: "Hi" });
    expect(axiosPrivate.post).toHaveBeenCalledWith("/api/chat", {
      message: "Hi",
    });
    expect(result.reply).toBe("Hello there!");
  });
});

