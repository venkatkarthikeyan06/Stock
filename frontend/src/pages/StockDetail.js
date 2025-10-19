import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, TrendingUp, TrendingDown, Building2, DollarSign } from "lucide-react";
import PriceChart from "../components/PriceChart";
import { Button } from "../components/ui/button";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StockDetail = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("1M");

  useEffect(() => {
    fetchStock();
  }, [symbol]);

  const fetchStock = async () => {
    try {
      const response = await axios.get(`${API}/companies/${symbol}`);
      setStock(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching stock:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading stock data...</p>
        </div>
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl text-gray-400 mb-4">Stock not found</p>
          <Button onClick={() => navigate("/companies")} className="bg-teal-500 hover:bg-teal-600">
            Back to Companies
          </Button>
        </div>
      </div>
    );
  }

  const isPositive = stock.changePercent >= 0;

  return (
    <div className="min-h-screen py-8" data-testid="stock-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button
          onClick={() => navigate("/companies")}
          variant="ghost"
          data-testid="back-button"
          className="mb-6 text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Companies
        </Button>

        {/* Stock Header */}
        <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start space-x-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-1" data-testid="stock-name">{stock.name}</h1>
                <div className="flex items-center space-x-3 text-sm text-gray-400">
                  <span className="font-mono font-semibold text-white" data-testid="stock-symbol">{stock.symbol}</span>
                  <span>•</span>
                  <span data-testid="stock-exchange">{stock.exchange}</span>
                  <span>•</span>
                  <span data-testid="stock-sector">{stock.sector}</span>
                </div>
              </div>
            </div>

            <div className="flex space-x-2">
              <Button
                onClick={() => navigate("/compare", { state: { symbol: stock.symbol } })}
                data-testid="add-to-compare-btn"
                className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
              >
                Add to Compare
              </Button>
            </div>
          </div>

          {/* Price Info */}
          <div className="mt-6 flex flex-wrap items-baseline gap-4">
            <div className="flex items-baseline space-x-3">
              <span className="text-5xl font-bold" data-testid="current-price">₹{stock.currentPrice.toLocaleString()}</span>
              <span
                className={`text-2xl font-semibold flex items-center ${
                  isPositive ? "text-green-500" : "text-red-500"
                }`}
                data-testid="price-change"
              >
                {isPositive ? (
                  <TrendingUp className="w-6 h-6 mr-1" />
                ) : (
                  <TrendingDown className="w-6 h-6 mr-1" />
                )}
                {isPositive ? "+" : ""}₹{Math.abs(stock.change).toFixed(2)} ({isPositive ? "+" : ""}
                {stock.changePercent}%)
              </span>
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-4" data-testid="last-update">
            Last updated: {new Date(stock.lastUpdate).toLocaleString("en-IN")}
          </p>
        </div>

        {/* Chart */}
        <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold" data-testid="chart-title">Price Chart</h2>
            <div className="flex space-x-2">
              {["1D", "1W", "1M", "1Y"].map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  data-testid={`timeframe-${tf}`}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    timeframe === tf
                      ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white"
                      : "bg-white/5 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          <div className="h-96">
            <PriceChart data={stock.historical} dataKey="price" color="#14b8a6" />
          </div>
        </div>

        {/* Key Stats */}
        <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold mb-6" data-testid="key-stats-title">Key Statistics</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">Market Cap</p>
              <p className="text-2xl font-bold" data-testid="market-cap">{stock.marketCap}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">P/E Ratio</p>
              <p className="text-2xl font-bold" data-testid="pe-ratio">{stock.pe}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">Dividend Yield</p>
              <p className="text-2xl font-bold" data-testid="dividend-yield">{stock.dividend}%</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">Volume</p>
              <p className="text-2xl font-bold" data-testid="volume">{(stock.volume / 1000000).toFixed(2)}M</p>
            </div>
          </div>
        </div>

        {/* 52 Week Range */}
        <div className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-6" data-testid="52w-title">52 Week Range</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">52W High</p>
              <p className="text-3xl font-bold text-green-500" data-testid="52w-high">₹{stock.high52w.toLocaleString()}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-sm text-gray-400 mb-2">52W Low</p>
              <p className="text-3xl font-bold text-red-500" data-testid="52w-low">₹{stock.low52w.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetail;