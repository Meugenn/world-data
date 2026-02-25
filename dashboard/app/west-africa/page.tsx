"use client";

import { useState, useEffect } from "react";
import { fetchWestAfricaData } from "@/lib/dataFetcher";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function formatNumber(num: number): string {
  return new Intl.NumberFormat().format(num);
}

function formatScore(num: number): string {
  return num.toFixed(3);
}

function getBlocColor(bloc: string): string {
  const colors: Record<string, string> = {
    ECOWAS: "var(--accent-green)",
    UEMOA: "var(--accent-purple)",
    "ECOWAS/UEMOA": "var(--accent-amber)",
    External: "var(--text-secondary)",
  };
  return colors[bloc] || "var(--text-muted)";
}

function getCityName(cityId: string): string {
  // Simple mapping - in real app, would use actual city data
  const cityMap: Record<string, string> = {
    "ABJ": "Abidjan",
    "ACC": "Accra",
    "BKO": "Bamako",
    "CKY": "Conakry",
    "DKR": "Dakar",
    "LFW": "Lomé",
    "NIM": "Niamey",
    "OUA": "Ouagadougou",
    "BEN": "Cotonou",
    "FNA": "Freetown",
  };
  return cityMap[cityId] || cityId;
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <div className="card card-hover" style={{ padding: "20px 24px" }}>
      <div className="label-mono" style={{ marginBottom: 12 }}>
        {label}
      </div>
      <div className="stat-value" style={{ color: accent }}>
        {value}
      </div>
    </div>
  );
}

interface CityData {
  id: string;
  name: string;
  country: string;
  bloc: string;
  population?: number;
  gdp?: number;
}

interface EconomicData {
  [key: string]: {
    gdp: number;
    growth: number;
    inflation: number;
  };
}

export default function WestAfricaPage() {
  const [data, setData] = useState<{
    cities: CityData[];
    economic: EconomicData;
    edges: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await fetchWestAfricaData();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="label-mono">Loading West Africa data...</div>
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

  const { cities, economic, edges } = data;

  // Calculate summary stats
  const summary = {
    nodes: cities.length,
    edges: edges.length,
    ecowasActive: cities.filter(c => c.bloc === "ECOWAS").length,
    uemoaCfa: cities.filter(c => c.bloc === "UEMOA").length,
    portCities: cities.filter(c => c.id.includes("PORT") || c.name.toLowerCase().includes("port")).length,
    countries: [...new Set(cities.map(c => c.country))].length,
  };

  // Filter cities based on search
  const filteredCities = cities.filter(city =>
    city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    city.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    city.bloc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Prepare chart data
  const countryGDPData = Object.entries(economic).map(([country, stats]) => ({
    country,
    gdp: stats.gdp,
    growth: stats.growth,
  })).sort((a, b) => b.gdp - a.gdp).slice(0, 8);

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">West Africa Dashboard</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        West Africa Economic Network
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 32,
        }}
      >
        Real-time data from West African Free Trade Zone analysis
      </p>

      {/* Search and Filter */}
      <div style={{ marginBottom: 24, display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <input
            type="text"
            placeholder="Search cities, countries, or blocs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 12px 8px 36px",
              background: "var(--bg-card)",
              border: "1px solid var(--border-card)",
              borderRadius: "6px",
              color: "var(--text-primary)",
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize: "12px",
            }}
          />
          <span
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          >
            🔍
          </span>
        </div>
        <button
          className="export-button"
          onClick={() => alert("Export West Africa data")}
        >
          <span className="label-mono">Export Data</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 16,
          marginBottom: 40,
        }}
      >
        <StatCard
          label="Cities"
          value={summary.nodes}
          accent="var(--accent-green)"
        />
        <StatCard
          label="Connections"
          value={summary.edges}
          accent="var(--accent-purple)"
        />
        <StatCard
          label="ECOWAS Members"
          value={summary.ecowasActive}
          accent="var(--accent-green)"
        />
        <StatCard
          label="UEMOA / CFA"
          value={summary.uemoaCfa}
          accent="var(--accent-purple)"
        />
        <StatCard
          label="Port Cities"
          value={summary.portCities}
          accent="var(--accent-amber)"
        />
        <StatCard
          label="Countries"
          value={summary.countries}
          accent="var(--text-secondary)"
        />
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
        {/* GDP by Country */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Top Economies by GDP ($B)
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryGDPData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
                <XAxis dataKey="country" stroke="var(--text-secondary)" fontSize={10} />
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
                <Bar dataKey="gdp" name="GDP ($B)" fill="var(--accent-green)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Growth Rates */}
        <div className="card" style={{ padding: 24 }}>
          <div className="label-mono" style={{ marginBottom: 16 }}>
            Economic Growth Rates (%)
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryGDPData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-card)" />
                <XAxis dataKey="country" stroke="var(--text-secondary)" fontSize={10} />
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

      {/* Cities Table */}
      <div className="card" style={{ padding: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          West African Cities ({filteredCities.length} total)
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>City</th>
              <th>Country</th>
              <th>Bloc</th>
              <th>Economic Status</th>
              <th>GDP Growth</th>
            </tr>
          </thead>
          <tbody>
            {filteredCities.slice(0, 15).map((city) => {
              const econData = economic[city.country];
              return (
                <tr key={city.id}>
                  <td>
                    <span style={{ color: "var(--text-primary)" }}>
                      {city.name}
                    </span>
                  </td>
                  <td>{city.country}</td>
                  <td>
                    <span
                      className="bloc-badge"
                      style={{
                        background: `${getBlocColor(city.bloc)}15`,
                        color: getBlocColor(city.bloc),
                        border: `1px solid ${getBlocColor(city.bloc)}30`,
                      }}
                    >
                      {city.bloc}
                    </span>
                  </td>
                  <td>
                    {econData ? (
                      <span>${econData.gdp}B</span>
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>N/A</span>
                    )}
                  </td>
                  <td>
                    {econData ? (
                      <span
                        style={{
                          color: econData.growth > 0 
                            ? "var(--accent-green)" 
                            : "var(--accent-red)",
                        }}
                      >
                        {econData.growth > 0 ? "+" : ""}{econData.growth}%
                      </span>
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>N/A</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredCities.length > 15 && (
          <div style={{ marginTop: 16, textAlign: "center" }}>
            <span className="label-mono">
              Showing 15 of {filteredCities.length} cities. Use search to filter.
            </span>
          </div>
        )}
      </div>

      {/* Comparison Section */}
      <div className="card" style={{ padding: 24, marginTop: 24 }}>
        <div className="label-mono" style={{ marginBottom: 16 }}>
          Regional Comparison
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div>
            <div className="label-mono" style={{ marginBottom: 8 }}>
              Total Regional GDP
            </div>
            <div style={{ fontSize: 32, fontWeight: 600, color: "var(--accent-green)" }}>
              ${Object.values(economic).reduce((sum, e) => sum + e.gdp, 0).toLocaleString()}B
            </div>
          </div>
          <div>
            <div className="label-mono" style={{ marginBottom: 8 }}>
              Average Growth Rate
            </div>
            <div style={{ fontSize: 32, fontWeight: 600, color: "var(--accent-purple)" }}>
              {(
                Object.values(economic).reduce((sum, e) => sum + e.growth, 0) / 
                Object.keys(economic).length
              ).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
