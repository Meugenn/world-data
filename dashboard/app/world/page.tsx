"use client";

import { useState, useEffect } from "react";
import { fetchWorldData } from "@/lib/dataFetcher";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function WorldPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await fetchWorldData();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching world data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="label-mono">Loading world data...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-container">
        <div className="label-mono" style={{ color: "var(--accent-red)" }}>
          Failed to load data
        </div>
      </div>
    );
  }

  const { regions, indicators } = data;

  // Prepare growth comparison data
  const growthData = regions.map((region: any) => ({
    region: region.region,
    growth: region.growth,
    gdpPerCapita: Math.round((region.gdp * 1000) / region.population),
  }));

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">World Dashboard</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        Global Economic Overview
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 32,
        }}
      >
        Worldwide economic indicators and regional comparisons
      </p>

      {/* Global Indicators */}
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
            Global GDP
          </div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            ${indicators.globalGDP.toLocaleString()}T
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Avg Growth Rate
          </div>
          <div className="stat-value" style={{ color: "var(--accent-purple)" }}>
            {indicators.avgGrowth}%
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            World Population
          </div>
          <div className="stat-value" style={{ color: "var(--accent-amber)" }}>
            {indicators.globalPopulation.toLocaleString()}B
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Trade Volume
          </div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            ${indicators.tradeVolume.toLocaleString()}T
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
        {/* Regional GDP Comparison */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Regional GDP ($B)
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
                <XAxis dataKey="region" stroke="var(--text-secondary)" fontSize={10} angle={-45} textAnchor="end" />
                <YAxis stroke="var(--text-secondary)" fontSize={10} />
                <Tooltip 
                  formatter={(value) => [`$${value}B`, 'GDP']}
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 15, 25, 0.95)',
                    border: '1px solid var(--border-card)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)'
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="gdp" 
                  name="GDP ($B)" 
                  fill="var(--accent-green)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Growth Rates */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Regional Growth Rates (%)
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={regions}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
                <XAxis dataKey="region" stroke="var(--text-secondary)" fontSize={10} angle={-45} textAnchor="end" />
                <YAxis stroke="var(--text-secondary)" fontSize={10} />
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Growth']}
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 15, 25, 0.95)',
                    border: '1px solid var(--border-card)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="growth" 
                  name="Growth (%)" 
                  stroke="var(--accent-purple)" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Regions Table */}
      <div className="card" style={{ padding: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Regional Economic Indicators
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
            {regions.map((region: any) => (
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
                      color: region.growth > 2 
                        ? "var(--accent-green)" 
                        : region.growth > 0
                        ? "var(--accent-amber)"
                        : "var(--accent-red)",
                    }}
                  >
                    {region.growth > 0 ? "+" : ""}{region.growth}%
                  </span>
                </td>
                <td>{region.population.toLocaleString()}</td>
                <td>${Math.round(region.gdp * 0.32).toLocaleString()}</td>
                <td>${Math.round((region.gdp * 1000) / region.population).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Growth vs GDP per Capita */}
      <div className="card" style={{ padding: 24, marginTop: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Growth vs GDP per Capita Analysis
        </div>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
              <XAxis dataKey="region" stroke="var(--text-secondary)" fontSize={10} angle={-45} textAnchor="end" />
              <YAxis yAxisId="left" stroke="var(--accent-purple)" fontSize={10} />
              <YAxis yAxisId="right" orientation="right" stroke="var(--accent-green)" fontSize={10} />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'growth') return [`${value}%`, 'Growth Rate'];
                  if (name === 'gdpPerCapita') return [`$${value}`, 'GDP per Capita'];
                  return [value, name];
                }}
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 15, 25, 0.95)',
                  border: '1px solid var(--border-card)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)'
                }}
              />
              <Legend />
              <Bar 
                yAxisId="left"
                dataKey="growth" 
                name="Growth Rate (%)" 
                fill="var(--accent-purple)"
                radius={[4, 4, 0, 0]}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="gdpPerCapita" 
                name="GDP per Capita ($)" 
                stroke="var(--accent-green)" 
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}