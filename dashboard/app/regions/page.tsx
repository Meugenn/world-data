"use client";

import { useState, useEffect } from "react";
import { fetchRegionsData } from "@/lib/dataFetcher";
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

export default function RegionsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState("gdp");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await fetchRegionsData();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching regions data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="label-mono">Loading comparative data...</div>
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

  const { westAfrica, europe, world } = data;

  // Prepare comparison data
  const comparisonData = [
    {
      region: "West Africa",
      nodes: westAfrica.summary.nodes,
      edges: westAfrica.summary.edges,
      gdp: 850, // Example value
      growth: 3.8,
      countries: westAfrica.summary.countries || 15,
    },
    {
      region: "Europe",
      nodes: europe.summary.countries,
      edges: 0, // Not applicable
      gdp: europe.summary.totalGDP,
      growth: 1.2,
      countries: europe.summary.countries,
    },
    {
      region: "Global Avg",
      nodes: 0, // Not applicable
      edges: 0,
      gdp: world.indicators.globalGDP / 6, // Rough average
      growth: world.indicators.avgGrowth,
      countries: 195, // Total countries in the world
    },
  ];

  // Prepare trend data
  const trendData = [
    { year: "2020", westAfrica: 2.5, europe: -5.8, global: -3.1 },
    { year: "2021", westAfrica: 4.2, europe: 5.9, global: 6.0 },
    { year: "2022", westAfrica: 3.9, europe: 3.4, global: 3.1 },
    { year: "2023", westAfrica: 3.8, europe: 0.5, global: 2.7 },
    { year: "2024", westAfrica: 4.1, europe: 1.2, global: 2.9 },
  ];

  const metrics = {
    gdp: { key: "gdp", label: "GDP ($B)", color: "var(--accent-green)" },
    growth: { key: "growth", label: "Growth (%)", color: "var(--accent-purple)" },
    countries: { key: "countries", label: "Countries", color: "var(--accent-amber)" },
    nodes: { key: "nodes", label: "Nodes/Cities", color: "var(--text-secondary)" },
  };

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">Comparative Analysis</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        Cross-Regional Comparison
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 32,
        }}
      >
        Side-by-side analysis of different regions and their economic indicators
      </p>

      {/* Metric Selector */}
      <div style={{ marginBottom: 24 }}>
        <div className="label-mono" style={{ marginBottom: 8 }}>
          Compare By:
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {Object.entries(metrics).map(([key, metric]) => (
            <button
              key={key}
              onClick={() => setSelectedMetric(key)}
              style={{
                padding: "6px 12px",
                background: selectedMetric === key 
                  ? metric.color 
                  : "var(--bg-card)",
                border: `1px solid ${selectedMetric === key ? metric.color : "var(--border-card)"}`,
                borderRadius: "6px",
                color: selectedMetric === key 
                  ? "var(--bg-primary)" 
                  : "var(--text-secondary)",
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize: "11px",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {metric.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="card" style={{ padding: 24, marginBottom: 40 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Regional Comparison: {metrics[selectedMetric as keyof typeof metrics].label}
        </div>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
              <XAxis dataKey="region" stroke="var(--text-secondary)" fontSize={10} />
              <YAxis stroke="var(--text-secondary)" fontSize={10} />
              <Tooltip 
                formatter={(value) => {
                  const metric = metrics[selectedMetric as keyof typeof metrics];
                  if (metric.key === "gdp") return [`$${value}B`, 'GDP'];
                  if (metric.key === "growth") return [`${value}%`, 'Growth'];
                  return [value, metric.label];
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
                dataKey={metrics[selectedMetric as keyof typeof metrics].key} 
                name={metrics[selectedMetric as keyof typeof metrics].label}
                fill={metrics[selectedMetric as keyof typeof metrics].color}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Growth Trends */}
      <div className="card" style={{ padding: 24, marginBottom: 40 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          GDP Growth Trends 2020-2024 (%)
        </div>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
              <XAxis dataKey="year" stroke="var(--text-secondary)" fontSize={10} />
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
                dataKey="westAfrica" 
                name="West Africa" 
                stroke="var(--accent-green)" 
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="europe" 
                name="Europe" 
                stroke="var(--accent-purple)" 
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="global" 
                name="Global" 
                stroke="var(--accent-amber)" 
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Comparison Table */}
      <div className="card" style={{ padding: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Detailed Regional Comparison
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Region</th>
              <th>GDP ($B)</th>
              <th>Growth (%)</th>
              <th>Countries</th>
              <th>Nodes/Cities</th>
              <th>Connections</th>
              <th>GDP per Capita</th>
            </tr>
          </thead>
          <tbody>
            {comparisonData.map((region) => (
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
                <td>{region.countries}</td>
                <td>{region.nodes || "N/A"}</td>
                <td>{region.edges || "N/A"}</td>
                <td>
                  {region.region === "West Africa" 
                    ? "$2,125" 
                    : region.region === "Europe" 
                    ? "$34,328" 
                    : "$12,500"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Insights */}
      <div className="card" style={{ padding: 24, marginTop: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Key Insights
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div>
            <div className="label-mono" style={{ marginBottom: 8, color: "var(--accent-green)" }}>
              West Africa Strengths
            </div>
            <ul style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              <li>Higher growth rates compared to global average</li>
              <li>Young and growing population</li>
              <li>Increasing regional integration through ECOWAS</li>
              <li>Growing foreign investment in infrastructure</li>
            </ul>
          </div>
          <div>
            <div className="label-mono" style={{ marginBottom: 8, color: "var(--accent-purple)" }}>
              European Advantages
            </div>
            <ul style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              <li>Higher GDP per capita and developed infrastructure</li>
              <li>Strong intra-regional trade networks</li>
              <li>Advanced technology and innovation ecosystems</li>
              <li>Stable political and economic institutions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}