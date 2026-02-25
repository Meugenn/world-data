# World Data Pipeline

A synthetic data pipeline and dashboard for global indicators across all countries and territories.

## Overview

This project generates plausible synthetic datasets for **249 countries/territories** (ISO3 codes) across multiple dimensions:

- **Economic** – GDP per capita, growth, inflation, unemployment, trade (% of GDP)
- **Infrastructure** – Infrastructure quality, electricity access, internet users
- **Social** – Life expectancy, education, poverty
- **Environmental** – CO₂ emissions, renewable energy share
- **Governance** – Corruption perception, regulatory quality, political stability

Data is aligned with World Development Indicators (WDI), UN SDGs, and other global frameworks. The pipeline powers a React/Next.js dashboard for worldwide visualization and feeds a Graph Neural Network (GNN) for cross‑country spillover and convergence analysis.

## Structure

- `collectors/` – Modular data collectors (World Bank, UN, IMF, WTO, WHO, FAO)
- `core/` – Shared utilities, caching, configuration
- `dashboard/` – Next.js frontend (Vercel‑deployed) with world map, country profiles, time‑series
- `gnn/` – Graph Neural Network for global spillover and network effects
- `signals/` – Derived indicators (development gaps, risk scores, convergence clusters)
- `viz/` – Plotting and map utilities (global, regional, thematic)
- `data/` – Generated CSV/Parquet outputs
- `scripts/` – ETL and simulation scripts

## Key Features

- **Global coverage** – 249 countries/territories, 2015‑2025 time series.
- **Synthetic but realistic** – Anchored to World Bank regional baselines, with realistic noise and trends.
- **Multi‑source** – Harmonizes data from World Bank, UN, IMF, WTO, WHO, FAO.
- **Graph‑based modeling** – Countries as nodes, trade/migration/climate flows as edges.
- **Dashboard** – Interactive world map, country comparisons, SDG tracker, convergence monitoring.
- **Scenario simulation** – Simulates effects of global shocks, policy interventions, climate agreements.

## Regions (World Bank classification)

- **East Asia & Pacific** (EAS)
- **Europe & Central Asia** (ECS)
- **Latin America & Caribbean** (LCN)
- **Middle East & North Africa** (MEA)
- **North America** (NAC)
- **South Asia** (SAS)
- **Sub‑Saharan Africa** (SSF)

## Usage

1. Install dependencies: `pip install -r requirements.txt`
2. Run collectors: `python -m collectors.scheduler`
3. Generate signals: `python -m signals.compute`
4. Launch dashboard: `cd dashboard && npm run dev`

## Purpose

Built for research on global development, inequality, spillover effects, and policy simulation. The synthetic approach allows stress‑testing of global scenarios without sensitive real data.

## License

Internal research tool. Contact for collaboration.