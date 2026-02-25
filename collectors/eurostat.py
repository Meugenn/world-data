"""Eurostat data collector for EU + partner countries."""

from __future__ import annotations

import csv
import logging
import pathlib
import random
from typing import Optional

from .base import AbstractCollector, CACHE_DIR

logger = logging.getLogger(__name__)

# EU‑27 + EFTA + candidate + other European partners
COUNTRY_CODES = [
    # EU‑27
    "AUT", "BEL", "BGR", "HRV", "CYP", "CZE", "DNK", "EST", "FIN", "FRA",
    "DEU", "GRC", "HUN", "IRL", "ITA", "LVA", "LTU", "LUX", "MLT", "NLD",
    "POL", "PRT", "ROU", "SVK", "SVN", "ESP", "SWE",
    # EFTA
    "ISL", "LIE", "NOR", "CHE",
    # Candidate
    "ALB", "MNE", "SRB", "MKD", "TUR", "BIH", "UKR", "MDA", "GEO",
    # Other
    "GBR", "AND", "MCO", "SMR", "VAT", "KOS",
]

# Eurostat dataset codes
DATASETS = {
    "rail_infra": "rail_if_line_act",  # railway infrastructure activity
    "road_freight": "road_go_ta_tott",  # road freight transport
    "air_passengers": "avia_paoc",      # air passenger transport
    "digital_score": "isoc_ci_ac_i",    # digital scoreboard
    "trade_extra": "ext_lt_intratrd",   # extra‑EU trade
    "gdp_capita": "nama_10_pc",         # GDP per capita
}

# Baseline values (0‑100 scale) for synthetic generation
_INFRASTRUCTURE_BASELINES: dict[str, float] = {
    "DEU": 85.0,  # Germany — excellent infrastructure
    "FRA": 80.0,
    "NLD": 82.0,
    "SWE": 78.0,
    "ITA": 70.0,
    "ESP": 72.0,
    "POL": 65.0,
    "ROU": 55.0,
    "BGR": 50.0,
    "UKR": 45.0,
    "TUR": 60.0,
    "GBR": 79.0,
    "CHE": 83.0,
    "NOR": 77.0,
    "ISL": 70.0,
}

class EurostatCollector(AbstractCollector):
    """Collects Eurostat‑like synthetic data for European countries."""
    
    def __init__(self, cache_dir: Optional[pathlib.Path] = None):
        super().__init__(cache_dir)
        self.countries = COUNTRY_CODES
        self.baselines = _INFRASTRUCTURE_BASELINES
        
    def fetch(self, dataset: str, year: int) -> list[dict]:
        """Generate synthetic Eurostat data for given dataset and year."""
        rows = []
        for country in self.countries:
            base = self.baselines.get(country, 60.0)
            # Add trend + noise
            trend = 0.5 * (year - 2020)  # slight improvement over time
            noise = random.uniform(-3.0, 3.0)
            value = max(0.0, min(100.0, base + trend + noise))
            rows.append({
                "country": country,
                "year": year,
                "value": round(value, 2),
                "dataset": dataset,
            })
        return rows
    
    def run(self, output_path: pathlib.Path) -> None:
        """Run collection for all datasets and years."""
        years = list(range(2020, 2026))
        all_rows = []
        for dataset in DATASETS.keys():
            for year in years:
                all_rows.extend(self.fetch(dataset, year))
        
        with open(output_path, "w", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=["country", "year", "value", "dataset"])
            writer.writeheader()
            writer.writerows(all_rows)
        
        logger.info(f"Generated Eurostat synthetic data: {len(all_rows)} rows")