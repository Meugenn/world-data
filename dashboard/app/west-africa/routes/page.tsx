"use client";

import { useState, useMemo } from "react";
import { data, formatScore, formatNumber, getCityName, getCityById } from "@/lib/data";

interface TradeRouteRow {
  city_id: string;
  risk: number;
  redundancy: number;
  min_cut: number;
  shortest_path: string[];
  shortest_cost: number | null;
  min_cut_nodes: string[];
}

type SortKey = "risk" | "redundancy" | "min_cut" | "shortest_cost";

const COLUMNS: { key: SortKey; label: string; description: string }[] = [
  { key: "risk", label: "Risk", description: "Overall trade route risk" },
  { key: "redundancy", label: "Redundancy", description: "Route redundancy (higher = safer)" },
  { key: "min_cut", label: "Min Cut", description: "Minimum edges to disconnect" },
  { key: "shortest_cost", label: "Path Cost", description: "Shortest path cost to Dakar hub" },
];

export default function RoutesPage() {
  const [sortKey, setSortKey] = useState<SortKey>("risk");
  const [sortAsc, setSortAsc] = useState(true);

  // Convert trade_routes dict to array
  const rows: TradeRouteRow[] = useMemo(() => {
    return Object.entries(data.trade_routes).map(([cityId, route]) => ({
      city_id: cityId,
      ...route,
    }));
  }, []);

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      const av = (a[sortKey] as number | null) ?? Infinity;
      const bv = (b[sortKey] as number | null) ?? Infinity;
      return sortAsc ? av - bv : bv - av;
    });
  }, [rows, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === "redundancy" ? false : true);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">Risk Analysis</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        Trade Route Risk
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 32,
        }}
      >
        Route risk assessment for FTZ target cities. Lower risk indicates
        more resilient trade connections.
      </p>

      {/* Risk overview cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {(() => {
          const avgRisk =
            rows.reduce((s, r) => s + r.risk, 0) / rows.length;
          const minRisk = Math.min(...rows.map((r) => r.risk));
          const maxRisk = Math.max(...rows.map((r) => r.risk));
          return (
            <>
              <div className="card" style={{ padding: "16px 20px" }}>
                <div className="label-mono" style={{ marginBottom: 8 }}>
                  Avg Risk
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: "var(--accent-amber)",
                  }}
                >
                  {formatScore(avgRisk)}
                </div>
              </div>
              <div className="card" style={{ padding: "16px 20px" }}>
                <div className="label-mono" style={{ marginBottom: 8 }}>
                  Lowest Risk
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: "var(--accent-green)",
                  }}
                >
                  {formatScore(minRisk)}
                </div>
                <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4 }}>
                  {getCityName(rows.find((r) => r.risk === minRisk)?.city_id ?? "")}
                </div>
              </div>
              <div className="card" style={{ padding: "16px 20px" }}>
                <div className="label-mono" style={{ marginBottom: 8 }}>
                  Highest Risk
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: "var(--accent-red)",
                  }}
                >
                  {formatScore(maxRisk)}
                </div>
                <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4 }}>
                  {getCityName(rows.find((r) => r.risk === maxRisk)?.city_id ?? "")}
                </div>
              </div>
            </>
          );
        })()}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 24, overflow: "auto" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>City</th>
              <th>Country</th>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  title={col.description}
                  style={{
                    color: sortKey === col.key ? "var(--accent-green)" : undefined,
                    cursor: "pointer",
                  }}
                >
                  {col.label}
                  {sortKey === col.key && (sortAsc ? " ^" : " v")}
                </th>
              ))}
              <th>Shortest Path</th>
              <th>Min Cut Nodes</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((route, i) => {
              const cityInfo = getCityById(route.city_id);
              return (
                <tr key={route.city_id}>
                  <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                  <td style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                    {getCityName(route.city_id)}
                  </td>
                  <td>{cityInfo?.country ?? ""}</td>
                  {COLUMNS.map((col) => {
                    const rawVal = route[col.key];
                    const val = rawVal as number | null;
                    const isRisk = col.key === "risk";

                    let color = "var(--text-secondary)";
                    if (val != null && isRisk) {
                      color =
                        val > 0.4
                          ? "var(--accent-red)"
                          : val > 0.3
                          ? "var(--accent-amber)"
                          : "var(--accent-green)";
                    }

                    return (
                      <td key={col.key}>
                        <span style={{ color }}>
                          {val == null
                            ? "—"
                            : col.key === "min_cut"
                            ? val
                            : col.key === "redundancy"
                            ? formatNumber(val)
                            : formatScore(val)}
                        </span>
                      </td>
                    );
                  })}
                  <td style={{ fontSize: 10, color: "var(--text-muted)" }}>
                    {route.shortest_path.map(getCityName).join(" → ")}
                  </td>
                  <td style={{ fontSize: 10, color: "var(--text-muted)" }}>
                    {route.min_cut_nodes.length > 0
                      ? route.min_cut_nodes.map(getCityName).join(", ")
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
