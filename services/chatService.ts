// file: src/services/chatService.ts

import { FarmerProfile } from "../types";

// The request body for our new /api/chat endpoint
interface ChatRequestBody {
  query: string;
  profile: FarmerProfile;
  farmDataCsv: string;
  predictionContext?: string;
}

// The response from our new /api/chat endpoint
interface ChatApiResponse {
  text: string;
  sources?: any[];
}

export const getChatResponse = async (
  requestBody: ChatRequestBody
): Promise<ChatApiResponse> => {
  const response = await fetch(
    "https://agrisage-backend-zldj.onrender.com/api/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || "Failed to get response from the server."
    );
  }

  return response.json();
};
