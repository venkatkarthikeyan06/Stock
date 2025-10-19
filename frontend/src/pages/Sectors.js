import { useEffect, useState } from "react";
import axios from "axios";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Sectors = () => {
  const navigate = useNavigate();
  const [sectors, setSectors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSectors();
  }, []);

  const fetchSectors = async () => {
    try {
      const response = await axios.get(`${API}/sectors`);
      setSectors(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching sectors:", error);
      setLoading(false);
    }
  };

  const getHeatmapColor = (change) => {
    if (change > 2) return "bg-green-500";
    if (change > 1) return "bg-green-600";
    if (change > 0) return "bg-green-700";
    if (change > -1) return "bg-red-700";
    if (change > -2) return "bg-red-600";
    return "bg-red-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading sectors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="sectors-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="sectors-title">Sectors & Indices</h1>
          <p className="text-gray-400" data-testid="sectors-subtitle">
            Performance overview of all market sectors
          </p>
        </div>

        {/* Top Performing Sectors */}
        <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center" data-testid="top-sectors-title">
            <TrendingUp className="w-6 h-6 text-green-500 mr-2" />
            Top Performing Sectors Today
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sectors.slice(0, 3).map((sector) => {
              const isPositive = sector.avgChange >= 0;
              return (
                <div
                  key={sector.sector}
                  className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all"
                  data-testid={`top-sector-${sector.sector}`}
                >
                  <h3 className="font-semibold mb-2">{sector.sector}</h3>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-sm text-gray-400">{sector.count} companies</span>
                    <span
                      className={`text-xl font-bold ${
                        isPositive ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {isPositive ? "+" : ""}{sector.avgChange}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sector Heatmap */}
        <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold mb-6" data-testid="heatmap-title">Sector Heatmap</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {sectors.map((sector) => {
              const isPositive = sector.avgChange >= 0;
              return (
                <div
                  key={sector.sector}
                  className={`${getHeatmapColor(
                    sector.avgChange
                  )} rounded-xl p-6 flex flex-col items-center justify-center text-center transition-transform hover:scale-105 cursor-pointer`}
                  onClick={() => navigate("/companies")}
                  data-testid={`heatmap-${sector.sector}`}
                >
                  <h3 className="font-bold text-white mb-2">{sector.sector}</h3>
                  <p className="text-2xl font-bold text-white">
                    {isPositive ? "+" : ""}{sector.avgChange}%
                  </p>
                  <p className="text-xs text-white/80 mt-1">{sector.count} stocks</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sector Details */}
        <div className="space-y-4">
          {sectors.map((sector) => {
            const isPositive = sector.avgChange >= 0;
            return (
              <div key={sector.sector} className="glass rounded-xl p-6" data-testid={`sector-detail-${sector.sector}`}>
                <div className="flex flex-wrap items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {isPositive ? (
                      <TrendingUp className="w-6 h-6 text-green-500" />
                    ) : (
                      <TrendingDown className="w-6 h-6 text-red-500" />
                    )}
                    <h3 className="text-xl font-bold">{sector.sector}</h3>
                  </div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-sm text-gray-400">{sector.count} companies</span>
                    <span
                      className={`text-2xl font-bold ${
                        isPositive ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {isPositive ? "+" : ""}{sector.avgChange}%
                    </span>
                  </div>
                </div>

                {/* Top Stocks in Sector */}
                <div className="space-y-2">
                  <p className="text-sm text-gray-400 mb-2">Top stocks in this sector:</p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {sector.topStocks.map((stock) => {
                      const stockPositive = stock.changePercent >= 0;
                      return (
                        <div
                          key={stock.symbol}
                          onClick={() => navigate(`/stock/${stock.symbol}`)}
                          className="bg-white/5 rounded-lg p-3 hover:bg-white/10 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold">{stock.symbol}</span>
                            <span
                              className={`text-sm font-semibold ${
                                stockPositive ? "text-green-500" : "text-red-500"
                              }`}
                            >
                              {stockPositive ? "+" : ""}{stock.changePercent}%
                            </span>
                          </div>
                          <p className="text-xs text-gray-400">₹{stock.currentPrice.toLocaleString()}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Sectors;