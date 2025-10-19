import { TrendingUp, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";

const StockCard = ({ stock }) => {
  const navigate = useNavigate();
  const isPositive = stock.changePercent >= 0;

  return (
    <div
      onClick={() => navigate(`/stock/${stock.symbol}`)}
      className="glass rounded-xl p-4 card-hover cursor-pointer"
      data-testid={`stock-card-${stock.symbol}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-lg" data-testid="stock-symbol">{stock.symbol}</h3>
          <p className="text-xs text-gray-400" data-testid="stock-name">{stock.name}</p>
        </div>
        {isPositive ? (
          <TrendingUp className="w-5 h-5 text-green-500" data-testid="trend-up-icon" />
        ) : (
          <TrendingDown className="w-5 h-5 text-red-500" data-testid="trend-down-icon" />
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold" data-testid="stock-price">₹{stock.currentPrice.toLocaleString()}</span>
          <span
            className={`text-sm font-semibold ${
              isPositive ? "text-green-500" : "text-red-500"
            }`}
            data-testid="stock-change"
          >
            {isPositive ? "+" : ""}{stock.changePercent}%
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-400">
          <span data-testid="stock-volume">Vol: {(stock.volume / 1000000).toFixed(2)}M</span>
          <span data-testid="stock-exchange" className="px-2 py-1 bg-teal-500/20 text-teal-400 rounded">
            {stock.exchange}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StockCard;