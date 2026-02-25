"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "calc(100vh - 64px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text-muted)",
        fontSize: 12,
      }}
    >
      Loading map...
    </div>
  ),
});

export default function MapPage() {
  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <span className="label-mono">Geospatial</span>
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 600,
          marginBottom: 8,
          color: "var(--text-primary)",
        }}
      >
        Network Map
      </h1>
      <p
        style={{
          fontSize: 12,
          color: "var(--text-muted)",
          marginBottom: 24,
        }}
      >
        Interactive map of all 44 cities, colored by bloc membership. FTZ
        targets highlighted with amber ring.
      </p>

      <div
        className="card"
        style={{
          height: "calc(100vh - 220px)",
          overflow: "hidden",
          padding: 0,
        }}
      >
        <MapView />
      </div>
    </div>
  );
}
