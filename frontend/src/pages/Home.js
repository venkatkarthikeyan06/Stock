import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowRight, TrendingUp, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MarketTicker from "../components/MarketTicker";
import StockCard from "../components/StockCard";
import PriceChart from "../components/PriceChart";
import { Button } from "../components/ui/button";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const navigate = useNavigate();
  const [indices, setIndices] = useState([]);
  const [topGainers, setTopGainers] = useState([]);
  const [topLosers, setTopLosers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [indicesRes, gainersRes, losersRes] = await Promise.all([
        axios.get(`${API}/indices`),
        axios.get(`${API}/top-gainers?limit=6`),
        axios.get(`${API}/top-losers?limit=6`),
      ]);
      setIndices(indicesRes.data);
      setTopGainers(gainersRes.data);
      setTopLosers(losersRes.data);
      setSelectedIndex(indicesRes.data[0]);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading market data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-900/20 via-transparent to-blue-900/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="text-center space-y-6 fade-in">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold" data-testid="hero-title">
              Track Indian Stocks in
              <span className="gradient-text"> Real-Time</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto" data-testid="hero-subtitle">
              Complete NSE & BSE market analysis with live prices, charts, and insights
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button
                onClick={() => navigate("/companies")}
                data-testid="explore-companies-btn"
                className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-8 py-6 text-lg rounded-xl"
              >
                Explore Companies
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                onClick={() => navigate("/compare")}
                data-testid="compare-stocks-btn"
                variant="outline"
                className="border-2 border-teal-500 text-teal-500 hover:bg-teal-500/10 px-8 py-6 text-lg rounded-xl"
              >
                Compare Stocks
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Market Ticker */}
      <MarketTicker indices={indices} />

      {/* Index Chart */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
            <h2 className="text-2xl font-bold" data-testid="indices-title">Market Indices</h2>
            <div className="flex flex-wrap gap-2">
              {indices.slice(0, 3).map((index) => (
                <button
                  key={index.symbol}
                  onClick={() => setSelectedIndex(index)}
                  data-testid={`index-btn-${index.symbol}`}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    selectedIndex?.symbol === index.symbol
                      ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white"
                      : "bg-white/5 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {index.name}
                </button>
              ))}
            </div>
          </div>

          {selectedIndex && (
            <div className="space-y-4">
              <div className="flex items-baseline space-x-4">
                <span className="text-4xl font-bold" data-testid="selected-index-value">
                  {selectedIndex.value.toLocaleString()}
                </span>
                <span
                  className={`text-xl font-semibold flex items-center ${
                    selectedIndex.changePercent >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                  data-testid="selected-index-change"
                >
                  {selectedIndex.changePercent >= 0 ? (
                    <TrendingUp className="w-5 h-5 mr-1" />
                  ) : (
                    <TrendingDown className="w-5 h-5 mr-1" />
                  )}
                  {selectedIndex.changePercent >= 0 ? "+" : ""}{selectedIndex.changePercent}%
                </span>
              </div>
              <div className="h-80">
                <PriceChart data={selectedIndex.historical} dataKey="value" color="#14b8a6" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Gainers & Losers */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Top Gainers */}
          <div className="space-y-4" data-testid="top-gainers-section">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center">
                <TrendingUp className="w-6 h-6 text-green-500 mr-2" />
                Top Gainers
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {topGainers.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
            </div>
          </div>

          {/* Top Losers */}
          <div className="space-y-4" data-testid="top-losers-section">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center">
                <TrendingDown className="w-6 h-6 text-red-500 mr-2" />
                Top Losers
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {topLosers.map((stock) => (
                <StockCard key={stock.symbol} stock={stock} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Today's Summary */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-6" data-testid="market-summary-title">Today's Market Summary</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {indices.map((index) => {
              const isPositive = index.changePercent >= 0;
              return (
                <div
                  key={index.symbol}
                  className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all"
                  data-testid={`summary-card-${index.symbol}`}
                >
                  <h3 className="text-sm text-gray-400 mb-2">{index.name}</h3>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold">{index.value.toLocaleString()}</span>
                    <span
                      className={`text-sm font-semibold ${
                        isPositive ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {isPositive ? "+" : ""}{index.changePercent}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-6 text-center" data-testid="last-update">
            Last updated: {new Date().toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;