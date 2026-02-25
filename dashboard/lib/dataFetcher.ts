import axios from "axios";

const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/Meugenn";

export async function fetchWestAfricaData() {
  try {
    const [cities, economic, edges] = await Promise.all([
      axios.get(`${GITHUB_RAW_BASE}/west-africa-data/main/data/cities.json`),
      axios.get(`${GITHUB_RAW_BASE}/west-africa-data/main/data/economic_state.json`),
      axios.get(`${GITHUB_RAW_BASE}/west-africa-data/main/data/edges.json`),
    ]);

    return {
      cities: cities.data,
      economic: economic.data,
      edges: edges.data,
    };
  } catch (error) {
    console.error("Error fetching West Africa data:", error);
    throw error;
  }
}

export async function fetchEuropeData() {
  try {
    // For now, return mock data - update with actual Europe data URLs when available
    const mockData = {
      countries: [
        { name: "Germany", gdp: 4500, growth: 0.2, population: 83 },
        { name: "France", gdp: 2900, growth: 0.8, population: 67 },
        { name: "Italy", gdp: 2100, growth: 0.5, population: 59 },
        { name: "Spain", gdp: 1600, growth: 1.2, population: 47 },
        { name: "Netherlands", gdp: 1100, growth: 0.7, population: 17 },
      ],
      trade: {
        intraEU: 3500,
        extraEU: 2200,
        growthRate: 1.5,
      },
    };

    return mockData;
  } catch (error) {
    console.error("Error fetching Europe data:", error);
    throw error;
  }
}

export async function fetchWorldData() {
  try {
    // Mock world data - can be replaced with actual API calls
    const mockData = {
      regions: [
        { region: "North America", gdp: 26500, growth: 2.1, population: 370 },
        { region: "Europe", gdp: 18500, growth: 1.2, population: 750 },
        { region: "Asia", gdp: 38500, growth: 4.5, population: 4700 },
        { region: "South America", gdp: 3200, growth: 1.8, population: 430 },
        { region: "Africa", gdp: 2900, growth: 3.2, population: 1400 },
        { region: "Oceania", gdp: 1800, growth: 2.3, population: 45 },
      ],
      indicators: {
        globalGDP: 97500,
        avgGrowth: 2.7,
        globalPopulation: 8100,
        tradeVolume: 24500,
      },
    };

    return mockData;
  } catch (error) {
    console.error("Error fetching world data:", error);
    throw error;
  }
}

export async function fetchRegionsData() {
  try {
    // Fetch data from multiple regions for comparison
    const [westAfrica, europe, world] = await Promise.all([
      fetchWestAfricaData(),
      fetchEuropeData(),
      fetchWorldData(),
    ]);

    return {
      westAfrica: {
        summary: {
          nodes: westAfrica.cities?.length || 0,
          edges: westAfrica.edges?.length || 0,
          // Add more summary stats as needed
        },
      },
      europe: {
        summary: {
          countries: europe.countries?.length || 0,
          totalGDP: europe.countries?.reduce((sum, c) => sum + c.gdp, 0) || 0,
        },
      },
      world: world,
    };
  } catch (error) {
    console.error("Error fetching regions data:", error);
    throw error;
  }
}