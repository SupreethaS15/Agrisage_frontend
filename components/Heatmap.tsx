
import React, { useMemo } from 'react';
import { FarmData } from '../types.ts';

interface HeatmapProps {
  data: FarmData[];
  xAxisKey: keyof FarmData;
  yAxisKey: keyof FarmData;
  valueKey: keyof FarmData;
  title: string;
}

const getColor = (value: number, min: number, max: number): string => {
  if (min === max || isNaN(value)) return 'rgba(34, 197, 94, 0.5)'; // Single color if all values are the same
  const percentage = (value - min) / (max - min);
  // HSL color wheel: 0 is red, 120 is green. We map our percentage to this range.
  // A low percentage (bad) will be closer to red, a high percentage (good) will be closer to green.
  const hue = percentage * 120;
  return `hsla(${hue}, 80%, 60%, 0.7)`;
};


const Heatmap: React.FC<HeatmapProps> = ({ data, xAxisKey, yAxisKey, valueKey, title }) => {
  const { xLabels, yLabels, matrix, minValue, maxValue } = useMemo(() => {
    if (!data.length) return { xLabels: [], yLabels: [], matrix: {}, minValue: 0, maxValue: 0 };

    const xLabelsSet = new Set<string>();
    const yLabelsSet = new Set<string>();
    let tempMinValue = Infinity;
    let tempMaxValue = -Infinity;

    data.forEach(item => {
      if (item[xAxisKey] === undefined || item[yAxisKey] === undefined) return;
      xLabelsSet.add(String(item[xAxisKey]));
      yLabelsSet.add(String(item[yAxisKey]));
      const rawValue = item[valueKey];
      if (rawValue !== null && rawValue !== undefined) {
          const val = Number(rawValue);
          if (!isNaN(val)) {
            if (val < tempMinValue) tempMinValue = val;
            if (val > tempMaxValue) tempMaxValue = val;
          }
      }
    });

    const xLabels = Array.from(xLabelsSet).sort();
    const yLabels = Array.from(yLabelsSet).sort();
    const matrix: { [key: string]: number | undefined } = {};

    data.forEach(item => {
      const key = `${item[yAxisKey]}_${item[xAxisKey]}`;
      const rawValue = item[valueKey];
      if (rawValue !== null && rawValue !== undefined) {
          const value = Number(rawValue);
          if (!isNaN(value)) {
              matrix[key] = value;
          }
      }
    });

    return { xLabels, yLabels, matrix, minValue: tempMinValue === Infinity ? 0 : tempMinValue, maxValue: tempMaxValue === -Infinity ? 0 : tempMaxValue };
  }, [data, xAxisKey, yAxisKey, valueKey]);

  if (!xLabels.length || !yLabels.length) {
    return <p className="text-center text-gray-500 py-4">Not enough data to create a heatmap.</p>;
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 overflow-x-auto">
      <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">{title}</h3>
      <div className="inline-block min-w-full align-middle">
        <table className="min-w-full border-collapse text-center">
          <thead>
            <tr>
              <th className="p-2 text-xs font-semibold text-gray-600 border border-gray-200 bg-gray-50"></th>
              {xLabels.map(label => (
                <th key={label} className="p-2 text-xs font-semibold text-gray-600 border border-gray-200 bg-gray-50 whitespace-nowrap">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {yLabels.map(yLabel => (
              <tr key={yLabel}>
                <td className="p-2 text-xs font-semibold text-gray-600 border border-gray-200 bg-gray-50 text-right whitespace-nowrap">{yLabel}</td>
                {xLabels.map(xLabel => {
                  const value = matrix[`${yLabel}_${xLabel}`];
                  const color = value !== undefined ? getColor(value, minValue, maxValue) : '#f8fafc';
                  return (
                    <td key={`${yLabel}_${xLabel}`} className="p-0 border border-gray-200" style={{ backgroundColor: color }}>
                      <div className="w-16 h-10 flex items-center justify-center text-xs font-medium text-gray-800 backdrop-saturate-50">
                        {value !== undefined ? value.toFixed(2) : '-'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Heatmap;