import { useEffect, useState } from "react";
import axios from "axios";
import { Search, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "../components/ui/input";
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

const Companies = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    filterAndSort();
  }, [companies, search, sectorFilter, sortBy]);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get(`${API}/companies`);
      setCompanies(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setLoading(false);
    }
  };

  const filterAndSort = () => {
    let filtered = [...companies];

    // Search filter
    if (search) {
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.symbol.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Sector filter
    if (sectorFilter !== "all") {
      filtered = filtered.filter((c) => c.sector === sectorFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "price") return b.currentPrice - a.currentPrice;
      if (sortBy === "change") return b.changePercent - a.changePercent;
      if (sortBy === "volume") return b.volume - a.volume;
      return 0;
    });

    setFilteredCompanies(filtered);
  };

  const sectors = [...new Set(companies.map((c) => c.sector))];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading companies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="companies-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="companies-title">All Companies</h1>
          <p className="text-gray-400" data-testid="companies-count">
            {filteredCompanies.length} companies listed on NSE & BSE
          </p>
        </div>

        {/* Filters */}
        <div className="glass rounded-xl p-4 mb-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by name or symbol..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="search-input"
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>

            <Select value={sectorFilter} onValueChange={setSectorFilter}>
              <SelectTrigger data-testid="sector-filter" className="bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="All Sectors" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-white/10">
                <SelectItem value="all">All Sectors</SelectItem>
                {sectors.map((sector) => (
                  <SelectItem key={sector} value={sector}>
                    {sector}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger data-testid="sort-filter" className="bg-white/5 border-white/10 text-white">
                <ArrowUpDown className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-white/10">
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="change">Change %</SelectItem>
                <SelectItem value="volume">Volume</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="glass rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="companies-table">
              <thead className="bg-white/5">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Company</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Symbol</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Exchange</th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-gray-300">Price (₹)</th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-gray-300">Change %</th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-gray-300">Volume</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">Market Cap</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((company) => {
                  const isPositive = company.changePercent >= 0;
                  return (
                    <tr
                      key={company.symbol}
                      onClick={() => navigate(`/stock/${company.symbol}`)}
                      data-testid={`company-row-${company.symbol}`}
                      className="border-t border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold">{company.name}</div>
                          <div className="text-xs text-gray-400">{company.sector}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold">{company.symbol}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-teal-500/20 text-teal-400 rounded text-xs">
                          {company.exchange}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">
                        {company.currentPrice.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span
                          className={`font-semibold ${
                            isPositive ? "text-green-500" : "text-red-500"
                          }`}
                        >
                          {isPositive ? "+" : ""}{company.changePercent}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-400">
                        {(company.volume / 1000000).toFixed(2)}M
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">{company.marketCap}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Companies;