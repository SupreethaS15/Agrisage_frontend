
import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  LineChart,
  ScatterChart,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line,
  Scatter,
} from 'recharts';
import { FarmData, VisualizationSpec } from '../types.ts';
import Heatmap from './Heatmap.tsx';

interface VisualizationRendererProps {
  spec: VisualizationSpec;
  data: any[];
}

const CHART_COLORS = ['#22c55e', '#f97316', '#3b82f6', '#ec4899', '#8b5cf6', '#f59e0b'];

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const name = payload[0].name;
    const value = payload[0].value;
    // For pie charts, the label is the name.
    const displayLabel = label || name;
    
    return (
      <div className="p-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg shadow-md">
        <p className="font-bold text-gray-700">{displayLabel}</p>
        {payload.map((pld: any, index: number) => (
          <p key={index} style={{ color: pld.color || pld.fill }} className="text-sm">
            {`${pld.name}: ${pld.value.toLocaleString()}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};


const VisualizationRenderer: React.FC<VisualizationRendererProps> = ({ spec, data }) => {
  const { chartType, dataKeyX, dataKeyY, dataKeyZ, title } = spec;

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={dataKeyX} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{fontSize: "14px"}}/>
            {dataKeyY.map((key, index) => (
              <Bar key={key} dataKey={key} name={key.replace(/_/g, ' ')} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={dataKeyX} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{fontSize: "14px"}}/>
            {dataKeyY.map((key, index) => (
              <Line key={key} type="monotone" dataKey={key} name={key.replace(/_/g, ' ')} stroke={CHART_COLORS[index % CHART_COLORS.length]} strokeWidth={2} />
            ))}
          </LineChart>
        );
      case 'scatter':
        return (
          <ScatterChart>
             <CartesianGrid strokeDasharray="3 3" />
             <XAxis type="number" dataKey={dataKeyX} name={dataKeyX} tick={{ fontSize: 12 }}/>
             <YAxis type="number" dataKey={dataKeyY[0]} name={dataKeyY[0]} tick={{ fontSize: 12 }}/>
             <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
             <Legend wrapperStyle={{fontSize: "14px"}}/>
             <Scatter name={title} data={data} fill={CHART_COLORS[0]}/>
          </ScatterChart>
        );
      case 'heatmap':
        if (!dataKeyZ || !dataKeyY[0]) {
            return <p className="text-red-500">Invalid spec for heatmap: missing dataKeyZ or dataKeyY.</p>;
        }
        return (
            <Heatmap 
                data={data as FarmData[]}
                xAxisKey={dataKeyX as keyof FarmData}
                yAxisKey={dataKeyY[0] as keyof FarmData}
                valueKey={dataKeyZ as keyof FarmData}
                title={title}
            />
        );
       case 'pie':
        if (!dataKeyX || !dataKeyY[0]) {
          return <p className="text-red-500">Invalid spec for pie chart: missing dataKeyX or dataKeyY.</p>;
        }
        const nameKey = dataKeyX;
        const valueKey = dataKeyY[0];
        
        const RADIAN = Math.PI / 180;
        const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
          if (percent < 0.05) return null; // Don't render label for small slices
          const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
          const x = cx + radius * Math.cos(-midAngle * RADIAN);
          const y = cy + radius * Math.sin(-midAngle * RADIAN);
        
          return (
            <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-bold">
              {`${(percent * 100).toFixed(0)}%`}
            </text>
          );
        };

        return (
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey={valueKey}
                    nameKey={nameKey}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{fontSize: "14px"}}/>
            </PieChart>
        );
      default:
        return <p className="text-red-500">Unsupported chart type: {chartType}</p>;
    }
  };
  
  // The heatmap component has its own container styling.
  if (spec.chartType === 'heatmap') {
      return renderChart();
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 h-full flex flex-col">
      <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">{title}</h3>
      <div className="w-full flex-grow h-72 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default VisualizationRenderer;