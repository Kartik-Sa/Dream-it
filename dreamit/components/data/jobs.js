import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as ScatterTooltip, 
  ResponsiveContainer, ReferenceLine, ZAxis,
  BarChart, Bar, Legend, Tooltip as BarTooltip
} from 'recharts';

export default function DreamItDashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hideOutliers, setHideOutliers] = useState(false); // Default to showing all now that we have better data

  useEffect(() => {
    axios.get('http://localhost:8000/api/job-opportunities')
      .then(response => {
        setData(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-xl text-gray-600 font-semibold">Loading Dashboard Data...</p>
      </div>
    );
  }

  // Filter for scatter chart
  const chartData = hideOutliers 
    ? data.filter(item => item.demand < 50000 && item.competition < 50000)
    : data;

  // Medians for scatter chart lines
  const medianDemand = chartData.length 
    ? chartData.reduce((sum, item) => sum + item.demand, 0) / chartData.length 
    : 0;
  
  const medianCompetition = chartData.length 
    ? chartData.reduce((sum, item) => sum + item.competition, 0) / chartData.length 
    : 0;

  // --- BAR CHART DATA PREP ---
  // 1. Sort by highest demand, take top 10
  const topDemandData = [...chartData]
    .sort((a, b) => b.demand - a.demand)
    .slice(0, 10);

  // 2. Sort by highest competition, take top 10
  const topCompetitionData = [...chartData]
    .sort((a, b) => b.competition - a.competition)
    .slice(0, 10);

  // Custom Tooltip for Scatter Chart
  const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const pointData = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 shadow-xl rounded-lg z-50">
          <p className="font-bold text-gray-800 border-b pb-2 mb-2 text-lg">
            {pointData.industry}
          </p>
          <p className="text-sm text-green-600 mb-1">
            Demand (Jobs): <span className="font-bold">{pointData.demand}</span>
          </p>
          <p className="text-sm text-red-500 mb-1">
            Competition (Seekers): <span className="font-bold">{pointData.competition}</span>
          </p>
          <p className="text-sm text-indigo-600 font-semibold mt-3 pt-2 border-t">
            Opportunity Score: {pointData.score.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* --- SCATTER PLOT SECTION --- */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <header className="mb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">DreamIt Job Market Matrix</h1>
              <p className="text-gray-500 mt-2 text-lg">
                Target industries in the <span className="font-semibold text-indigo-600">Top Left</span> quadrant for high demand and low competition.
              </p>
            </div>
            
            <button 
              onClick={() => setHideOutliers(!hideOutliers)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors border whitespace-nowrap ${
                hideOutliers 
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {hideOutliers ? 'Showing Normal Industries' : 'Showing All Data (Including Outliers)'}
            </button>
          </header>

          <div className="h-[500px] w-full bg-gray-50/50 rounded-xl p-4 border border-gray-100 mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 40, bottom: 30, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  type="number" dataKey="competition" name="Competition" tick={{ fill: '#6b7280' }}
                  label={{ value: 'Competition (Number of Seekers)', position: 'insideBottom', offset: -20, fill: '#374151', fontWeight: 500 }} 
                />
                <YAxis 
                  type="number" dataKey="demand" name="Demand" tick={{ fill: '#6b7280' }}
                  label={{ value: 'Demand (Available Roles)', angle: -90, position: 'insideLeft', fill: '#374151', fontWeight: 500 }} 
                />
                <ZAxis type="number" dataKey="score" range={[80, 300]} name="Score" />
                <ScatterTooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomScatterTooltip />} />
                
                <ReferenceLine x={medianCompetition} stroke="#ef4444" strokeDasharray="5 5" label={{ value: "Avg Competition", position: "top", fill: "#ef4444", fontSize: 12 }} />
                <ReferenceLine y={medianDemand} stroke="#22c55e" strokeDasharray="5 5" label={{ value: "Avg Demand", position: "right", fill: "#22c55e", fontSize: 12 }} />
                
                <Scatter name="Industries" data={chartData} fill="#6366f1" opacity={0.85} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* --- BAR CHARTS SECTION --- */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          
          {/* Bar Chart 1: Top Demand */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Top 10 Industries by Demand</h2>
            <p className="text-sm text-gray-500 mb-6">Industries currently hiring the most workers.</p>
            
            <div className="h-[450px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topDemandData} margin={{ top: 20, right: 20, left: 0, bottom: 120 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
                  <XAxis 
                    dataKey="industry" 
                    angle={-45} 
                    textAnchor="end" 
                    interval={0} 
                    tick={{ fontSize: 11, fill: '#4b5563' }} 
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#4b5563' }} />
                  <BarTooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '20px' }} />
                  <Bar dataKey="demand" name="Total Jobs Available" fill="#22c55e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart 2: Top Competition */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Top 10 Industries by Competition</h2>
            <p className="text-sm text-gray-500 mb-6">Industries with the highest number of job seekers.</p>
            
            <div className="h-[450px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCompetitionData} margin={{ top: 20, right: 20, left: 0, bottom: 120 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
                  <XAxis 
                    dataKey="industry" 
                    angle={-45} 
                    textAnchor="end" 
                    interval={0} 
                    tick={{ fontSize: 11, fill: '#4b5563' }} 
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#4b5563' }} />
                  <BarTooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '20px' }} />
                  <Bar dataKey="competition" name="Total Job Seekers" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}