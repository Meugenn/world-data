"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface RegionData {
  region: string;
  gdp: number;
  growth: number;
  population: number;
  tradeVolume: number;
}

interface CountryData {
  name: string;
  value: number;
}

export default function GlobalOverviewPage() {
  const [regionData, setRegionData] = useState<RegionData[]>([]);
  const [gdpData, setGdpData] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGlobalData();
  }, []);

  const fetchGlobalData = async () => {
    try {
      // Mock data for demonstration - in real app, fetch from APIs
      const mockRegionData: RegionData[] = [
        { region: "West Africa", gdp: 850, growth: 3.8, population: 400, tradeVolume: 320 },
        { region: "Europe", gdp: 18500, growth: 1.2, population: 750, tradeVolume: 4500 },
        { region: "North America", gdp: 26500, growth: 2.1, population: 370, tradeVolume: 5200 },
        { region: "Asia", gdp: 38500, growth: 4.5, population: 4700, tradeVolume: 12500 },
        { region: "South America", gdp: 3200, growth: 1.8, population: 430, tradeVolume: 850 },
      ];

      const mockGdpData: CountryData[] = [
        { name: "USA", value: 26500 },
        { name: "China", value: 19500 },
        { name: "Germany", value: 4500 },
        { name: "Japan", value: 4200 },
        { name: "India", value: 3800 },
        { name: "UK", value: 3300 },
        { name: "France", value: 2900 },
        { name: "Brazil", value: 2200 },
        { name: "Italy", value: 2100 },
        { name: "Canada", value: 2000 },
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setRegionData(mockRegionData);
      setGdpData(mockGdpData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching global data:", error);
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="label-mono">Loading global data...</div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">Global Dashboard</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        Worldwide Economic Overview
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 32,
        }}
      >
        Comparative analysis across regions and countries
      </p>

      {/* Key Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 40,
        }}
      >
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Total GDP (Global)
          </div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            $97.5T
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Avg Growth Rate
          </div>
          <div className="stat-value" style={{ color: "var(--accent-purple)" }}>
            2.7%
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Global Population
          </div>
          <div className="stat-value" style={{ color: "var(--accent-amber)" }}>
            8.1B
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Trade Volume
          </div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            $24.5T
          </div>
        </div>
      </div>

      {/* Charts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          marginBottom: 40,
        }}
      >
        {/* Regional Comparison */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Regional Economic Indicators
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={regionData}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
                <XAxis dataKey="region" stroke="var(--text-secondary)" fontSize={10} />
                <YAxis stroke="var(--text-secondary)" fontSize={10} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 15, 25, 0.95)',
                    border: '1px solid var(--border-card)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)'
                  }}
                />
                <Legend />
                <Bar dataKey="gdp" name="GDP ($B)" fill="var(--accent-green)" barSize={20} />
                <Line type="monotone" dataKey="growth" name="Growth (%)" stroke="var(--accent-purple)" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top GDP Countries */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Top 10 Economies by GDP ($B)
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gdpData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {gdpData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`$${value}B`, 'GDP']}
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 15, 25, 0.95)',
                    border: '1px solid var(--border-card)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="card" style={{ padding: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Regional Comparative Analysis
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Region</th>
              <th>GDP ($B)</th>
              <th>Growth (%)</th>
              <th>Population (M)</th>
              <th>Trade Volume ($B)</th>
              <th>GDP per Capita</th>
            </tr>
          </thead>
          <tbody>
            {regionData.map((region) => (
              <tr key={region.region}>
                <td>
                  <span style={{ color: "var(--text-primary)" }}>
                    {region.region}
                  </span>
                </td>
                <td>${region.gdp.toLocaleString()}</td>
                <td>
                  <span
                    style={{
                      color: region.growth > 2 ? "var(--accent-green)" : "var(--accent-red)",
                    }}
                  >
                    {region.growth}%
                  </span>
                </td>
                <td>{region.population.toLocaleString()}</td>
                <td>${region.tradeVolume.toLocaleString()}</td>
                <td>${Math.round((region.gdp * 1000) / region.population).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Export Button */}
      <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
        <button
          className="export-button"
          onClick={() => alert("Export functionality would be implemented here")}
        >
          <span className="label-mono">Export Data</span>
        </button>
      </div>
    </div>
  );
}