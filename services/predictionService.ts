// services/predictionService.ts
import { PredictionRequest, PredictionResult, FarmerProfile } from "../types";

// Configuration - Update this with your actual backend URL
const BACKEND_BASE_URL =
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

interface BackendPredictionRequest {
  crop: string; // renamed to match backend expected field
  geometry: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  sowing_date: string;
  acres: number;
  season: string;
  year: number;
  farmer_profile?: {
    farmer_name: string;
    farm_name: string;
    crops: Array<{
      name: string;
      area: number;
      sowing_season: string;
    }>;
  };
}

interface BackendPredictionResponse {
  success: boolean;
  data: {
    crop_name: string;
    predicted_yield: number;
    confidence: number;
    factors: string[];
    recommendations: string[];
  };
  message?: string;
  error?: string;
}

// predictionService.ts
export class PredictionService {
  static async getPrediction(payload: {
    farmer_name: string;
    farm_name: string;
    features: number[];
    crops: string[];
  }) {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();

      // Ensure prediction exists before using map
      if (!data.prediction || !Array.isArray(data.prediction)) {
        throw new Error("Invalid prediction data");
      }

      return data.prediction;
    } catch (err) {
      console.error("Prediction service error:", err);
      throw err;
    }
  }
}

// Legacy function for compatibility
export const getPredictionResult = async (
  request: PredictionRequest,
  farmDataCSV: string,
  profile: FarmerProfile
): Promise<PredictionResult> => {
  return PredictionService.getPrediction(request, profile);
};
