"use client";

import { useState, useEffect } from "react";
import { fetchEuropeData } from "@/lib/dataFetcher";
import {
  BarChart,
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

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function EuropePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await fetchEuropeData();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching Europe data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="label-mono">Loading Europe data...</div>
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

  const { countries, trade } = data;

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">Europe Dashboard</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        European Economic Analysis
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 32,
        }}
      >
        European Union and regional economic indicators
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
            Total GDP
          </div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            ${countries.reduce((sum: number, c: any) => sum + c.gdp, 0).toLocaleString()}B
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Avg Growth
          </div>
          <div className="stat-value" style={{ color: "var(--accent-purple)" }}>
            {(countries.reduce((sum: number, c: any) => sum + c.growth, 0) / countries.length).toFixed(1)}%
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Total Population
          </div>
          <div className="stat-value" style={{ color: "var(--accent-amber)" }}>
            {countries.reduce((sum: number, c: any) => sum + c.population, 0).toLocaleString()}M
          </div>
        </div>
        <div className="card card-hover" style={{ padding: "20px 24px" }}>
          <div className="label-mono" style={{ marginBottom: 12 }}>
            Intra-EU Trade
          </div>
          <div className="stat-value" style={{ color: "var(--accent-green)" }}>
            ${trade.intraEU.toLocaleString()}B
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
        {/* GDP Distribution */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            GDP Distribution by Country
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={countries}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="gdp"
                >
                  {countries.map((entry: any, index: number) => (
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

        {/* Growth Comparison */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Economic Growth Rates
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} />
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
                <Bar 
                  dataKey="growth" 
                  name="Growth (%)" 
                  fill="var(--accent-purple)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Countries Table */}
      <div className="card" style={{ padding: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          European Countries Economic Data
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Country</th>
              <th>GDP ($B)</th>
              <th>Growth (%)</th>
              <th>Population (M)</th>
              <th>GDP per Capita</th>
            </tr>
          </thead>
          <tbody>
            {countries.map((country: any) => (
              <tr key={country.name}>
                <td>
                  <span style={{ color: "var(--text-primary)" }}>
                    {country.name}
                  </span>
                </td>
                <td>${country.gdp.toLocaleString()}</td>
                <td>
                  <span
                    style={{
                      color: country.growth > 0 
                        ? "var(--accent-green)" 
                        : "var(--accent-red)",
                    }}
                  >
                    {country.growth > 0 ? "+" : ""}{country.growth}%
                  </span>
                </td>
                <td>{country.population.toLocaleString()}</td>
                <td>${Math.round((country.gdp * 1000) / country.population).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Trade Data */}
      <div className="card" style={{ padding: 24, marginTop: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Trade Statistics
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
          <div>
            <div className="label-mono" style={{ marginBottom: 8 }}>
              Intra-EU Trade
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "var(--accent-green)" }}>
              ${trade.intraEU.toLocaleString()}B
            </div>
          </div>
          <div>
            <div className="label-mono" style={{ marginBottom: 8 }}>
              Extra-EU Trade
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "var(--accent-purple)" }}>
              ${trade.extraEU.toLocaleString()}B
            </div>
          </div>
          <div>
            <div className="label-mono" style={{ marginBottom: 8 }}>
              Trade Growth
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: "var(--accent-amber)" }}>
              {trade.growthRate}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}