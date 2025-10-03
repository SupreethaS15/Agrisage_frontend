// file: src/components/YieldReport.tsx

import React, { useEffect, useRef, useState } from "react";
import { PredictionResult } from "../types";
import { MapPinIcon, ArrowPathIcon } from "./Icons"; // Assuming you have this icon file
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import html2pdf from "html2pdf.js";

const reverseGeocode = async (lat: number, lon: number) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`
    );
    if (!response.ok) throw new Error("Failed to fetch location");
    const data = await response.json();
    const { village, town, city, county, state, country } = data.address;
    return (
      [village, town, city, county, state, country]
        .filter(Boolean)
        .join(", ") ||
      data.display_name ||
      "Unknown Location"
    );
  } catch (error) {
    console.error("Geocoding error:", error);
    return `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`;
  }
};

const ParameterCard: React.FC<{ label: string; value: string | number }> = ({
  label,
  value,
}) => (
  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 transition-all duration-200 ease-in-out hover:shadow-lg hover:-translate-y-1">
    <h5 className="text-sm font-medium text-gray-500 mb-1">{label}</h5>
    <p className="text-2xl font-bold text-gray-800">
      {typeof value === "number" ? value.toFixed(2) : value || "N/A"}
    </p>
  </div>
);

interface YieldReportProps {
  result: PredictionResult;
  isLoading: boolean;
}

const YieldReport: React.FC<YieldReportProps> = ({ result, isLoading }) => {
  const [locationName, setLocationName] = useState<string | null>(null);
  const reportRef = useRef(null);

  useEffect(() => {
    if (result.request.latitude && result.request.longitude) {
      reverseGeocode(result.request.latitude, result.request.longitude).then(
        setLocationName
      );
    }
  }, [result.request]);

  const handleDownloadPDF = () => {
    const element = reportRef.current;
    if (element) {
      const options = {
        margin: 0.5,
        filename: `Yield_Report_${result.request.cropName}_${
          new Date().toISOString().split("T")[0]
        }.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      };
      html2pdf().set(options).from(element).save();
    }
  };

  const {
    request,
    predicted_yield,
    parameters,
    recommendation,
    timeSeriesData,
  } = result;

  const params = parameters || {};

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/80 p-6 max-w-5xl mx-auto">
      <div className="flex justify-between mb-6 items-center">
        <div className="flex items-center gap-3">
          <MapPinIcon className="h-6 w-6 text-gray-500" />
          <span className="font-semibold text-gray-700">
            {locationName || "Loading location..."}
          </span>
        </div>
        <button
          onClick={handleDownloadPDF}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-colors"
        >
          Download PDF
        </button>
      </div>

      <div ref={reportRef} className="p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1 bg-green-50 border border-green-200 rounded-lg p-6 text-center transition-all duration-200 ease-in-out hover:shadow-xl hover:-translate-y-2">
            <h4 className="font-semibold text-green-800">
              Predicted Yield ({request.cropName})
            </h4>
            <p className="text-5xl font-bold text-green-700 my-2">
              {predicted_yield.toFixed(2)}
            </p>
            <p className="text-green-600 font-medium">tons/ha</p>
          </div>
          <div className="lg:col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-6 transition-all duration-200 ease-in-out hover:shadow-xl hover:-translate-y-2">
            <h4 className="font-semibold text-blue-800 mb-2">
              AI Recommendation
            </h4>
            {recommendation ? (
              <p className="text-blue-900 whitespace-pre-wrap">
                {recommendation}
              </p>
            ) : (
              <div className="flex items-center gap-2 text-blue-600">
                <ArrowPathIcon className="h-5 w-5 animate-spin" />
                <span>Generating recommendation...</span>
              </div>
            )}
          </div>
        </div>

        {params && (
          <div className="mb-8">
            <h4 className="text-lg font-bold text-gray-700 mb-4">
              Key Prediction Parameters
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <ParameterCard label="Nitrogen (N)" value={params.N} />
              <ParameterCard label="Phosphorus (P)" value={params.P} />
              <ParameterCard label="Potassium (K)" value={params.K} />
              <ParameterCard
                label="Avg. Temp (°C)"
                value={params.temperature}
              />
              <ParameterCard
                label="Total Rainfall (mm)"
                value={params.total_rainfall}
              />
              <ParameterCard
                label="Avg. Humidity (%)"
                value={params.relative_humidity}
              />
              <ParameterCard label="NDVI" value={params.ndvi} />
              <ParameterCard label="RSM" value={params.rsm} />
              <ParameterCard
                label="Windspeed (km/h)"
                value={params.windspeed}
              />
              <ParameterCard label="LST (°C)" value={params.lst} />
            </div>
          </div>
        )}

        {isLoading && (!timeSeriesData || timeSeriesData.length === 0) && (
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-2 text-gray-600">
              <ArrowPathIcon className="h-5 w-5 animate-spin" />
              <span>Loading chart data...</span>
            </div>
          </div>
        )}

        {timeSeriesData && timeSeriesData.length > 0 && (
          <div className="mt-8">
            <h4 className="text-lg font-bold text-gray-700 mb-4">
              📈 Predicted Environmental Trends
            </h4>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  fontSize={12}
                  tickFormatter={(tick) =>
                    new Date(tick).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                  angle={-20}
                  textAnchor="end"
                  height={50}
                />
                <YAxis yAxisId="left" stroke="#16a34a" domain={[0, 1]} />
                <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" />
                <Tooltip />
                <Legend />

                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="ndvi"
                  name="NDVI"
                  stroke="#16a34a"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="rsm"
                  name="Soil Moisture"
                  stroke="#84cc16"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="temperature"
                  name="Temp (°C)"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="lst"
                  name="LST (°C)"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="rainfall"
                  name="Rainfall (mm)"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default YieldReport;
