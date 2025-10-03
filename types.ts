// types.ts
export interface FarmData {
  [key: string]: string | number | null;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  sources?: string[];
  visualizationSpec?: VisualizationSpec;
  predictionResult?: PredictionResult;
}

export interface PredictionFeatures {
  ndvi: number;
  lst: number;
  windspeed: number;
  temperature: number;
  total_rainfall: number;
  relative_humidity: number;
  rsm: number;
  N: number;
  P: number;
  K: number;
}

export interface TimeSeriesDataPoint {
  date: string;
  ndvi?: number;
  rsm?: number;
  lst?: number;
  rainfall?: number;
  temperature?: number;
}

// 3. UPDATE PredictionResult to include the parameters
export interface PredictionResult {
  request: PredictionRequest;
  predicted_yield: number;
  warnings?: string[];
  parameters?: PredictionFeatures;
  recommendation?: string; // Add the parameters object here too
  ndviData?: NdivDataPoint[]; // <-- ADD THIS LINE
  timeSeriesData?: TimeSeriesDataPoint[]; // <-- RENAME AND UPDATE THIS
}

export interface PredictionRequest {
  cropName: string;
  acres: number;
  season: "Kharif" | "Rabi" | "All-Year";
  year: number;
  latitude: number; // <-- ADD THIS
  longitude: number;
  sowing_date: string; // <-- ADD THIS LINE
}

export interface PredictionResponse {
  predicted_yield: number;
  confidence: number; // Assuming confidence is part of the result, add if needed
  warnings?: string[];
  parameters?: PredictionFeatures; // Use the key 'parameters' to match your Python code
}

export enum MessageSender {
  USER = "user",
  BOT = "bot",
}

export enum AppMode {
  INSIGHTS = "insights",
  VISUALS = "visuals",
  PREDICTION = "prediction",
  REPORT = "report",
}

export enum AppView {
  CHAT = "chat",
}

export interface VisualizationSpec {
  type: "bar" | "line" | "scatter" | "heatmap" | "pie";
  title: string;
  xField: string;
  yField: string;
  colorField?: string;
  aggregation?: "sum" | "avg" | "count" | "max" | "min";
  filterConditions?: { field: string; value: string | number }[];
}

export interface CropInfo {
  id: string;
  name: string;
  area: number;
  sowingSeason: "Kharif" | "Rabi" | "All-Year";
}

export interface FarmerProfile {
  farmerName: string;
  farmName: string;
  crops: CropInfo[];
}

export type AppTab = "predict" | "chat" | "report";

export interface NdivDataPoint {
  date: string;
  ndvi: number;
}
