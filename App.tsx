// file: App.tsx
import React, { useState, useEffect } from "react";
import {
  FarmData,
  FarmerProfile,
  PredictionResult,
  AppTab,
  TimeSeriesDataPoint,
} from "./types.ts";
import { FARM_DATA_CSV } from "./constants.ts";
import BotIcon from "./components/BotIcon.tsx";
import TabSelector from "./components/TabSelector.tsx";
import Onboarding from "./components/Onboarding.tsx";
import PredictionForm from "./components/PredictionForm.tsx";
import YieldReport from "./components/YieldReport.tsx";
import CustomChatbot from "./components/CustomChatbot.tsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const parseFarmData = (csv: string): FarmData[] => {
  const lines = csv.trim().split("\n");
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",");
    const entry = headers.reduce((obj, header, index) => {
      const value = values[index]?.trim();
      if (!value) {
        obj[header] = null;
      } else {
        const numValue = parseFloat(value);
        obj[header] = isNaN(numValue) ? value : numValue;
      }
      return obj;
    }, {} as any);
    return entry as FarmData;
  });
};

const App: React.FC = () => {
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [farmData, setFarmData] = useState<FarmData[]>([]);
  const [predictIsLoading, setPredictIsLoading] = useState(false);

  // CHANGED: Renamed isLoading state for clarity. This is for the charts.
  const [isChartLoading, setIsChartLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>("predict");
  const [latestPrediction, setLatestPrediction] =
    useState<PredictionResult | null>(null);

  useEffect(() => {
    setFarmData(parseFarmData(FARM_DATA_CSV));
  }, []);

  const handleProfileSubmit = (submittedProfile: FarmerProfile) => {
    setProfile(submittedProfile);
  };

  const handlePredictionStart = () => {
    setPredictIsLoading(true);
    // NEW: Ensure chart loading is true when a new prediction starts
    setIsChartLoading(true);
  };

  // --- REFACTORED THIS ENTIRE FUNCTION ---
  const handlePredictionSuccess = (result: PredictionResult) => {
    setPredictIsLoading(false);
    setLatestPrediction(result);
    setActiveTab("report");

    // Fetch Recommendation (fast)
    fetch(`${API_BASE_URL}/api/recommendation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prediction: {
          predicted_yield: result.predicted_yield,
          parameters: result.parameters,
        },
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Recommendation request failed");
        }
        return res.json();
      })
      .then((recData) => {
        // Update state with the recommendation text as soon as it arrives
        setLatestPrediction((prev) =>
          prev ? { ...prev, recommendation: recData.recommendation } : null
        );
      })
      .catch((error) => {
        console.error("Recommendation fetch failed:", error);
        setLatestPrediction((prev) =>
          prev
            ? { ...prev, recommendation: "Could not load AI recommendation." }
            : null
        );
      });

    // Fetch Time Series (slow, runs in background)
    fetch(`${API_BASE_URL}/api/recommendation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        year: result.request.year,
        season: result.request.season,
        crop: result.request.cropName,
        geometry: {
          type: "Point",
          coordinates: [result.request.longitude, result.request.latitude],
        },
        sowing_date: result.request.sowing_date,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Time-series request failed");
        }
        return res.json();
      })
      .then((tsData) => {
        const timeSeries: TimeSeriesDataPoint[] =
          tsData.features?.time_series || [];
        // Update state with time series data when it arrives
        setLatestPrediction((prev) =>
          prev ? { ...prev, timeSeriesData: timeSeries } : null
        );
      })
      .catch((error) => {
        console.error("Time-series fetch failed:", error);
        // Ensure timeSeriesData is an empty array on failure to prevent chart errors
        setLatestPrediction((prev) =>
          prev ? { ...prev, timeSeriesData: [] } : null
        );
      })
      .finally(() => {
        // Stop the chart-specific loading indicator regardless of success or failure
        setIsChartLoading(false);
      });
  };

  const handlePredictionError = (errorMessage: string) => {
    alert(`Prediction Failed: ${errorMessage}`);
    setPredictIsLoading(false);
    setIsChartLoading(false);
  };

  if (!profile) {
    return <Onboarding onProfileSubmit={handleProfileSubmit} />;
  }

  return (
    <div className="bg-gray-50 text-gray-800 font-sans flex flex-col h-screen">
      <header className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-brand-green-100 p-2 rounded-full">
              <BotIcon className="w-8 h-8 text-brand-green-700" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-brand-green-800">
                Yield Predictor
              </h1>
              <p className="text-sm text-gray-500">
                AI-powered insights for {profile.farmerName}'s farm
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow overflow-y-auto">
        <div className="w-full mx-auto py-4">
          <TabSelector
            activeTab={activeTab}
            onTabChange={setActiveTab}
            hasReport={!!latestPrediction}
          />
        </div>

        <div className="p-4 max-w-7xl mx-auto h-[calc(100%-100px)]">
          {activeTab === "predict" && (
            <PredictionForm
              profile={profile}
              isLoading={predictIsLoading}
              onPredictionStart={handlePredictionStart}
              onPredictionSuccess={handlePredictionSuccess}
              onPredictionError={handlePredictionError}
            />
          )}

          {activeTab === "report" &&
            (latestPrediction ? (
              <YieldReport
                result={latestPrediction}
                // CHANGED: Pass the new chart-specific loading state
                isLoading={isChartLoading}
              />
            ) : (
              <div className="text-center p-8 text-gray-500">
                A report will be shown here after you generate a prediction.
              </div>
            ))}

          {activeTab === "chat" && (
            <div className="h-full rounded-lg border border-gray-200 overflow-hidden shadow-md">
              <CustomChatbot latestPrediction={latestPrediction} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
