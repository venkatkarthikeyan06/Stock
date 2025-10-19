import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { X } from "lucide-react";
import PriceChart from "../components/PriceChart";
import { Button } from "../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Compare = () => {
  const location = useLocation();
  const [allCompanies, setAllCompanies] = useState([]);
  const [selectedSymbols, setSelectedSymbols] = useState([]);
  const [compareData, setCompareData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
    if (location.state?.symbol) {
      setSelectedSymbols([location.state.symbol]);
    }
  }, []);

  useEffect(() => {
    if (selectedSymbols.length > 0) {
      compareStocks();
    } else {
      setCompareData([]);
    }
  }, [selectedSymbols]);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get(`${API}/companies`);
      setAllCompanies(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setLoading(false);
    }
  };

  const compareStocks = async () => {
    try {
      const response = await axios.post(`${API}/compare`, selectedSymbols);
      setCompareData(response.data);
    } catch (error) {
      console.error("Error comparing stocks:", error);
    }
  };

  const addStock = (symbol) => {
    if (selectedSymbols.length < 5 && !selectedSymbols.includes(symbol)) {
      setSelectedSymbols([...selectedSymbols, symbol]);
    }
  };

  const removeStock = (symbol) => {
    setSelectedSymbols(selectedSymbols.filter((s) => s !== symbol));
  };

  const colors = ["#14b8a6", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

  // Merge historical data for chart
  const mergedChartData = () => {
    if (compareData.length === 0) return [];
    
    const dateMap = new Map();
    compareData.forEach((stock, idx) => {
      stock.historical.forEach((point) => {
        const date = new Date(point.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
        if (!dateMap.has(date)) {
          dateMap.set(date, { date });
        }
        dateMap.get(date)[stock.symbol] = point.price;
      });
    });
    return Array.from(dateMap.values());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="compare-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="compare-title">Compare Stocks</h1>
          <p className="text-gray-400" data-testid="compare-subtitle">
            Compare up to 5 stocks side by side
          </p>
        </div>

        {/* Stock Selector */}
        <div className="glass rounded-xl p-6 mb-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <Select onValueChange={addStock} disabled={selectedSymbols.length >= 5}>
                <SelectTrigger data-testid="stock-selector" className="bg-white/5 border-white/10 text-white w-full max-w-md">
                  <SelectValue placeholder="Select a stock to compare..." />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-white/10 max-h-60">
                  {allCompanies
                    .filter((c) => !selectedSymbols.includes(c.symbol))
                    .map((company) => (
                      <SelectItem key={company.symbol} value={company.symbol}>
                        {company.symbol} - {company.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-400">
                {selectedSymbols.length}/5 selected
              </span>
            </div>

            {/* Selected Stocks */}
            {selectedSymbols.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedSymbols.map((symbol, idx) => (
                  <div
                    key={symbol}
                    data-testid={`selected-stock-${symbol}`}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white/5"
                    style={{ borderLeft: `4px solid ${colors[idx]}` }}
                  >
                    <span className="font-semibold">{symbol}</span>
                    <button
                      onClick={() => removeStock(symbol)}
                      data-testid={`remove-stock-${symbol}`}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Comparison */}
        {compareData.length > 0 && (
          <>
            {/* Combined Chart */}
            <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
              <h2 className="text-2xl font-bold mb-6" data-testid="chart-title">Price Comparison</h2>
              <div className="h-96">
                <PriceChart data={mergedChartData()} dataKey={compareData[0].symbol} color={colors[0]} />
              </div>
              <div className="flex flex-wrap gap-4 mt-4 justify-center">
                {compareData.map((stock, idx) => (
                  <div key={stock.symbol} className="flex items-center space-x-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: colors[idx] }}
                    ></div>
                    <span className="text-sm">{stock.symbol}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Comparison Table */}
            <div className="glass rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full" data-testid="comparison-table">
                  <thead className="bg-white/5">
                    <tr>
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Metric</th>
                      {compareData.map((stock, idx) => (
                        <th
                          key={stock.symbol}
                          className="text-right px-6 py-4 text-sm font-semibold text-gray-300"
                          style={{ borderLeft: `4px solid ${colors[idx]}` }}
                        >
                          {stock.symbol}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-white/5">
                      <td className="px-6 py-4 text-gray-400">Company</td>
                      {compareData.map((stock) => (
                        <td key={stock.symbol} className="px-6 py-4 text-right font-semibold">
                          {stock.name}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/5">
                      <td className="px-6 py-4 text-gray-400">Current Price</td>
                      {compareData.map((stock) => (
                        <td key={stock.symbol} className="px-6 py-4 text-right font-semibold">
                          ₹{stock.currentPrice.toLocaleString()}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/5">
                      <td className="px-6 py-4 text-gray-400">Change %</td>
                      {compareData.map((stock) => {
                        const isPositive = stock.changePercent >= 0;
                        return (
                          <td
                            key={stock.symbol}
                            className={`px-6 py-4 text-right font-semibold ${
                              isPositive ? "text-green-500" : "text-red-500"
                            }`}
                          >
                            {isPositive ? "+" : ""}{stock.changePercent}%
                          </td>
                        );
                      })}
                    </tr>
                    <tr className="border-t border-white/5">
                      <td className="px-6 py-4 text-gray-400">Market Cap</td>
                      {compareData.map((stock) => (
                        <td key={stock.symbol} className="px-6 py-4 text-right">
                          {stock.marketCap}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/5">
                      <td className="px-6 py-4 text-gray-400">P/E Ratio</td>
                      {compareData.map((stock) => (
                        <td key={stock.symbol} className="px-6 py-4 text-right">
                          {stock.pe}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-white/5">
                      <td className="px-6 py-4 text-gray-400">Dividend Yield</td>
                      {compareData.map((stock) => (
                        <td key={stock.symbol} className="px-6 py-4 text-right">
                          {stock.dividend}%
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Empty State */}
        {selectedSymbols.length === 0 && (
          <div className="glass rounded-2xl p-12 text-center" data-testid="empty-state">
            <p className="text-xl text-gray-400 mb-4">Select stocks to start comparing</p>
            <p className="text-sm text-gray-500">Choose up to 5 stocks from the dropdown above</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Compare;