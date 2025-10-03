import React, { useState, useMemo } from "react";
import { FarmData } from "../types.ts";
import VisualizationRenderer from "./VisualizationRenderer.tsx";
import KPICard from "./KPICard.tsx";

// --- ICONS ---
const LeafIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);
const ChartBarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);
const SunIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);
const ProductionIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
    />
  </svg>
);
const TrophyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z"
      transform="translate(0 2)"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M9 11l3-3m0 0l3 3m-3-3v8m-10 4h14M5 17h14"
      transform="translate(0 -5)"
    />
    <path
      d="M19 21H5a2 2 0 01-2-2V9a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2z"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);
const AccuracyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      fillRule="evenodd"
      stroke="none"
      fill="currentColor"
      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z"
      clipRule="evenodd"
    />
  </svg>
);

const FilterSelect: React.FC<{
  label: string;
  value: string;
  options: string[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}> = ({ label, value, options, onChange }) => (
  <div>
    <label htmlFor={label} className="block text-sm font-medium text-gray-500">
      {label}
    </label>
    <select
      id={label}
      value={value}
      onChange={onChange}
      className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-white text-gray-900 border-gray-300 focus:outline-none focus:ring-brand-green-500 focus:border-brand-green-500 sm:text-sm rounded-md shadow-sm"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

const Dashboard: React.FC<{ data: FarmData[] }> = ({ data }) => {
  const [filters, setFilters] = useState({
    year: "All",
    crop: "All",
    season: "All",
  });

  const filterOptions = useMemo(() => {
    if (!data.length) return { years: [], crops: [], seasons: [] };
    const years = [
      "All",
      ...Array.from(new Set(data.map((item) => String(item.year)))).sort(
        (a, b) => Number(b) - Number(a)
      ),
    ];
    const crops = [
      "All",
      ...Array.from(new Set(data.map((item) => item.crop))).sort(),
    ];
    const seasons = [
      "All",
      ...Array.from(new Set(data.map((item) => item.season))).sort(),
    ];
    return { years, crops, seasons };
  }, [data]);

  const handleFilterChange = (
    filterType: keyof typeof filters,
    value: string
  ) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const yearMatch =
        filters.year === "All" || String(item.year) === filters.year;
      const cropMatch = filters.crop === "All" || item.crop === filters.crop;
      const seasonMatch =
        filters.season === "All" || item.season === filters.season;
      return yearMatch && cropMatch && seasonMatch;
    });
  }, [data, filters]);

  const { kpiData, yieldByCrop, nutrientByCrop, yieldContribution } =
    useMemo(() => {
      if (!filteredData.length)
        return {
          kpiData: {},
          yieldByCrop: [],
          nutrientByCrop: [],
          yieldContribution: [],
        };

      const yieldData = filteredData.filter(
        (d) => typeof d.actual_yield === "number" && d.actual_yield > 0
      );

      // --- KPI Calculations ---
      const totalYield = yieldData.reduce(
        (sum, item) => sum + (item.actual_yield as number),
        0
      );
      const avgYield = totalYield / (yieldData.length || 1);
      const highestNdvi = Math.max(
        0,
        ...filteredData.map((item) => Number(item.ndvi ?? 0))
      );

      const predictionDifferences = yieldData
        .map(
          (item) =>
            Math.abs((item.predicted_yield ?? 0) - (item.actual_yield ?? 0)) /
            (item.actual_yield as number)
        )
        .filter((d) => !isNaN(d) && isFinite(d));
      const avgPredictionError =
        predictionDifferences.reduce((s, d) => s + d, 0) /
        (predictionDifferences.length || 1);
      const predictionAccuracy = 100 * (1 - avgPredictionError);

      const cropGroups = yieldData.reduce((acc, item) => {
        acc[item.crop] = acc[item.crop] || { total: 0, count: 0 };
        acc[item.crop].total += item.actual_yield as number;
        acc[item.crop].count++;
        return acc;
      }, {} as Record<string, { total: number; count: number }>);

      let bestCrop = { name: "N/A", avg: 0 };
      for (const crop in cropGroups) {
        const avg = cropGroups[crop].total / cropGroups[crop].count;
        if (avg > bestCrop.avg) {
          bestCrop = { name: crop, avg: avg };
        }
      }

      // --- Chart Data Calculations ---
      const yieldByCropAgg = Object.keys(cropGroups).map((crop) => ({
        crop,
        avg_actual_yield: cropGroups[crop].total / cropGroups[crop].count,
      }));
      const yieldContributionAgg = Object.keys(cropGroups).map((crop) => ({
        crop,
        total_yield: cropGroups[crop].total,
      }));

      const nutrientGroups = filteredData.reduce((acc, item) => {
        if (!acc[item.crop]) acc[item.crop] = { N: [], P: [], K: [] };
        if (item.N != null) acc[item.crop].N.push(item.N);
        if (item.P != null) acc[item.crop].P.push(item.P);
        if (item.K != null) acc[item.crop].K.push(item.K);
        return acc;
      }, {} as Record<string, { N: number[]; P: number[]; K: number[] }>);

      const nutrientByCropAgg = Object.keys(nutrientGroups).map((crop) => {
        const avg = (arr: number[]) =>
          arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0;
        return {
          crop,
          N: avg(nutrientGroups[crop].N),
          P: avg(nutrientGroups[crop].P),
          K: avg(nutrientGroups[crop].K),
        };
      });

      return {
        kpiData: {
          avgYield: avgYield.toFixed(2),
          totalProduction: totalYield.toFixed(2),
          highestNdvi: highestNdvi.toFixed(3),
          predictionAccuracy: predictionAccuracy.toFixed(1),
          bestCropName: bestCrop.name,
          bestCropYield: bestCrop.avg.toFixed(2),
        },
        yieldByCrop: yieldByCropAgg,
        nutrientByCrop: nutrientByCropAgg,
        yieldContribution: yieldContributionAgg,
      };
    }, [filteredData]);

  return (
    <div className="p-4 md:p-6 space-y-8 bg-gray-50">
      <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <h3 className="text-lg font-bold text-gray-800 md:col-span-1">
            Dashboard Filters
          </h3>
          <FilterSelect
            label="Year"
            value={filters.year}
            options={filterOptions.years}
            onChange={(e) => handleFilterChange("year", e.target.value)}
          />
          <FilterSelect
            label="Crop"
            value={filters.crop}
            options={filterOptions.crops}
            onChange={(e) => handleFilterChange("crop", e.target.value)}
          />
          <FilterSelect
            label="Season"
            value={filters.season}
            options={filterOptions.seasons}
            onChange={(e) => handleFilterChange("season", e.target.value)}
          />
        </div>
      </div>

      {filteredData.length === 0 ? (
        <div className="bg-white p-10 rounded-lg shadow-md border border-gray-200 text-center">
          <h3 className="text-lg font-bold text-gray-700">No Data Available</h3>
          <p className="text-gray-500 mt-2">
            There is no data matching your current filter selection. Please
            adjust your filters.
          </p>
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-bold text-gray-700 mb-4">
              Key Metrics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <KPICard
                title="Avg. Actual Yield (t/ha)"
                value={kpiData.avgYield ?? "N/A"}
                icon={<ChartBarIcon />}
                color="bg-brand-green-500"
              />
              <KPICard
                title="Total Production (t)"
                value={kpiData.totalProduction ?? "N/A"}
                icon={<ProductionIcon />}
                color="bg-blue-500"
              />
              <KPICard
                title="Highest NDVI Reading"
                value={kpiData.highestNdvi ?? "N/A"}
                icon={<LeafIcon />}
                color="bg-yellow-500"
              />
              <KPICard
                title="Best Performing Crop"
                value={`${kpiData.bestCropName} (${kpiData.bestCropYield} t/ha)`}
                icon={<TrophyIcon />}
                color="bg-orange-500"
              />
              <KPICard
                title="Prediction Accuracy"
                value={`${kpiData.predictionAccuracy}%`}
                icon={<AccuracyIcon />}
                color="bg-purple-500"
              />
              <KPICard
                title="Dominant Season"
                value={
                  filters.season === "All" ? "Kharif & Rabi" : filters.season
                }
                icon={<SunIcon />}
                color="bg-pink-500"
              />
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-700 mb-4">
              Detailed Analysis
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VisualizationRenderer
                data={filteredData}
                spec={{
                  chartType: "line",
                  dataKeyX: "year",
                  dataKeyY: ["actual_yield", "predicted_yield"],
                  title: "Yield Trends Over Years",
                }}
              />
              <VisualizationRenderer
                data={yieldByCrop}
                spec={{
                  chartType: "bar",
                  dataKeyX: "crop",
                  dataKeyY: ["avg_actual_yield"],
                  title: "Average Actual Yield by Crop",
                }}
              />
              <VisualizationRenderer
                data={yieldContribution}
                spec={{
                  chartType: "pie",
                  dataKeyX: "crop",
                  dataKeyY: ["total_yield"],
                  title: "Crop Production Contribution",
                }}
              />
              <VisualizationRenderer
                data={nutrientByCrop}
                spec={{
                  chartType: "bar",
                  dataKeyX: "crop",
                  dataKeyY: ["N", "P", "K"],
                  title: "Average Nutrient Levels (N-P-K) by Crop",
                }}
              />
              <VisualizationRenderer
                data={filteredData.filter((d) => d.ndvi && d.actual_yield)}
                spec={{
                  chartType: "scatter",
                  dataKeyX: "ndvi",
                  dataKeyY: ["actual_yield"],
                  title: "NDVI vs. Actual Yield",
                }}
              />
              <VisualizationRenderer
                data={filteredData.filter(
                  (d) => d.total_rainfall && d.actual_yield
                )}
                spec={{
                  chartType: "scatter",
                  dataKeyX: "total_rainfall",
                  dataKeyY: ["actual_yield"],
                  title: "Impact of Rainfall on Yield",
                }}
              />
              <div className="lg:col-span-2">
                <VisualizationRenderer
                  data={filteredData}
                  spec={{
                    chartType: "heatmap",
                    dataKeyX: "year",
                    dataKeyY: ["crop"],
                    dataKeyZ: "actual_yield",
                    title: "Yield Heatmap (Crop vs. Year)",
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
