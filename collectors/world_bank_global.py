"""World Bank‑style global data collector for all countries."""

from __future__ import annotations

import csv
import logging
import pathlib
import random
from typing import Optional

from .base import AbstractCollector, CACHE_DIR

logger = logging.getLogger(__name__)

# All ISO3 country codes (249 countries/territories)
COUNTRY_CODES = [
    "AFG", "ALB", "DZA", "ASM", "AND", "AGO", "AIA", "ATA", "ATG", "ARG",
    "ARM", "ABW", "AUS", "AUT", "AZE", "BHS", "BHR", "BGD", "BRB", "BLR",
    "BEL", "BLZ", "BEN", "BMU", "BTN", "BOL", "BES", "BIH", "BWA", "BVT",
    "BRA", "IOT", "BRN", "BGR", "BFA", "BDI", "CPV", "KHM", "CMR", "CAN",
    "CYM", "CAF", "TCD", "CHL", "CHN", "CXR", "CCK", "COL", "COM", "COG",
    "COD", "COK", "CRI", "CIV", "HRV", "CUB", "CUW", "CYP", "CZE", "DNK",
    "DJI", "DMA", "DOM", "ECU", "EGY", "SLV", "GNQ", "ERI", "EST", "SWZ",
    "ETH", "FLK", "FRO", "FJI", "FIN", "FRA", "GUF", "PYF", "ATF", "GAB",
    "GMB", "GEO", "DEU", "GHA", "GIB", "GRC", "GRL", "GRD", "GLP", "GUM",
    "GTM", "GGY", "GIN", "GNB", "GUY", "HTI", "HMD", "VAT", "HND", "HKG",
    "HUN", "ISL", "IND", "IDN", "IRN", "IRQ", "IRL", "IMN", "ISR", "ITA",
    "JAM", "JPN", "JEY", "JOR", "KAZ", "KEN", "KIR", "PRK", "KOR", "KWT",
    "KGZ", "LAO", "LVA", "LBN", "LSO", "LBR", "LBY", "LIE", "LTU", "LUX",
    "MAC", "MDG", "MWI", "MYS", "MDV", "MLI", "MLT", "MHL", "MTQ", "MRT",
    "MUS", "MYT", "MEX", "FSM", "MDA", "MCO", "MNG", "MNE", "MSR", "MAR",
    "MOZ", "MMR", "NAM", "NRU", "NPL", "NLD", "NCL", "NZL", "NIC", "NER",
    "NGA", "NIU", "NFK", "MKD", "MNP", "NOR", "OMN", "PAK", "PLW", "PSE",
    "PAN", "PNG", "PRY", "PER", "PHL", "PCN", "POL", "PRT", "PRI", "QAT",
    "REU", "ROU", "RUS", "RWA", "BLM", "SHN", "KNA", "LCA", "MAF", "SPM",
    "VCT", "WSM", "SMR", "STP", "SAU", "SEN", "SRB", "SYC", "SLE", "SGP",
    "SXM", "SVK", "SVN", "SLB", "SOM", "ZAF", "SGS", "SSD", "ESP", "LKA",
    "SDN", "SUR", "SJM", "SWE", "CHE", "SYR", "TWN", "TJK", "TZA", "THA",
    "TLS", "TGO", "TKL", "TON", "TTO", "TUN", "TUR", "TKM", "TCA", "TUV",
    "UGA", "UKR", "ARE", "GBR", "USA", "UMI", "URY", "UZB", "VUT", "VEN",
    "VNM", "VGB", "VIR", "WLF", "ESH", "YEM", "ZMB", "ZWE",
]

# World Development Indicators (WDI) codes
INDICATORS = {
    "gdp_per_capita": "NY.GDP.PCAP.CD",
    "gdp_growth": "NY.GDP.MKTP.KD.ZG",
    "inflation": "FP.CPI.TOTL.ZG",
    "unemployment": "SL.UEM.TOTL.ZS",
    "trade_percent_gdp": "NE.TRD.GNFS.ZS",
    "infrastructure_quality": "IQ.CPA.INFR.XQ",  # CPIA infrastructure rating
    "electricity_access": "EG.ELC.ACCS.ZS",
    "internet_users": "IT.NET.USER.ZS",
    "co2_emissions": "EN.ATM.CO2E.PC",
    "life_expectancy": "SP.DYN.LE00.IN",
}

# Baseline ranges (min‑max) for synthetic generation
_BASELINE_RANGES: dict[str, tuple[float, float]] = {
    "gdp_per_capita": (500.0, 120000.0),
    "gdp_growth": (-10.0, 15.0),
    "inflation": (-2.0, 50.0),
    "unemployment": (1.0, 30.0),
    "trade_percent_gdp": (10.0, 400.0),
    "infrastructure_quality": (10.0, 95.0),
    "electricity_access": (20.0, 100.0),
    "internet_users": (10.0, 99.0),
    "co2_emissions": (0.1, 20.0),
    "life_expectancy": (50.0, 85.0),
}

# Regional groupings (World Bank regions)
REGIONS = {
    "EAS": "East Asia & Pacific",
    "ECS": "Europe & Central Asia",
    "LCN": "Latin America & Caribbean",
    "MEA": "Middle East & North Africa",
    "NAC": "North America",
    "SAS": "South Asia",
    "SSF": "Sub‑Saharan Africa",
}

def get_region(country: str) -> str:
    """Map country to World Bank region (simplified)."""
    # Simplified mapping for demo; real mapping would be more precise
    if country in ["CHN", "JPN", "KOR", "IDN", "THA", "VNM", "PHL", "MYS", "SGP"]:
        return "EAS"
    elif country in ["DEU", "FRA", "GBR", "ITA", "ESP", "POL", "SWE", "CHE", "RUS"]:
        return "ECS"
    elif country in ["BRA", "MEX", "ARG", "COL", "PER", "CHL", "VEN"]:
        return "LCN"
    elif country in ["SAU", "ARE", "IRN", "EGY", "TUR", "ISR"]:
        return "MEA"
    elif country in ["USA", "CAN"]:
        return "NAC"
    elif country in ["IND", "PAK", "BGD", "LKA", "NPL"]:
        return "SAS"
    else:
        return "SSF"  # default fallback

class WorldBankGlobalCollector(AbstractCollector):
    """Collects World Bank‑like synthetic data for all countries."""
    
    def __init__(self, cache_dir: Optional[pathlib.Path] = None):
        super().__init__(cache_dir)
        self.countries = COUNTRY_CODES
        self.indicators = INDICATORS
        self.ranges = _BASELINE_RANGES
        
    def fetch(self, indicator: str, year: int) -> list[dict]:
        """Generate synthetic WDI data for given indicator and year."""
        rows = []
        for country in self.countries:
            region = get_region(country)
            min_val, max_val = self.ranges[indicator]
            # Base value depends on region/development level
            if region in ["NAC", "ECS"]:
                base = random.uniform(min_val * 0.7, max_val * 0.9)
            elif region in ["EAS", "MEA"]:
                base = random.uniform(min_val * 0.5, max_val * 0.7)
            elif region in ["LCN", "SAS"]:
                base = random.uniform(min_val * 0.3, max_val * 0.5)
            else:  # SSF
                base = random.uniform(min_val * 0.2, max_val * 0.4)
            
            # Trend: slight improvement over time for most indicators
            trend = 0.02 * (year - 2020) * (max_val - min_val) / 10
            noise = random.uniform(-0.05, 0.05) * (max_val - min_val)
            value = max(min_val, min(max_val, base + trend + noise))
            
            rows.append({
                "country": country,
                "region": region,
                "year": year,
                "value": round(value, 3),
                "indicator": indicator,
                "indicator_name": self.indicators.get(indicator, indicator),
            })
        return rows
    
    def run(self, output_path: pathlib.Path) -> None:
        """Run collection for all indicators and years."""
        years = list(range(2015, 2026))
        all_rows = []
        for indicator in self.indicators.keys():
            for year in years:
                all_rows.extend(self.fetch(indicator, year))
        
        with open(output_path, "w", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=["country", "region", "year", "value", "indicator", "indicator_name"])
            writer.writeheader()
            writer.writerows(all_rows)
        
        logger.info(f"Generated World Bank global synthetic data: {len(all_rows)} rows")