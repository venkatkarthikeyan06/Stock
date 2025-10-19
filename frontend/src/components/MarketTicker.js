import { useEffect, useState } from "react";

const MarketTicker = ({ indices }) => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => (prev >= 100 ? 0 : prev + 0.2));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  if (!indices || indices.length === 0) return null;

  const tickerItems = [...indices, ...indices];

  return (
    <div className="w-full overflow-hidden bg-gradient-to-r from-teal-900/20 to-blue-900/20 border-y border-white/10 py-3">
      <div
        className="flex space-x-8 whitespace-nowrap"
        style={{
          transform: `translateX(-${offset}%)`,
          transition: "transform 0.05s linear",
        }}
      >
        {tickerItems.map((index, idx) => {
          const isPositive = index.changePercent >= 0;
          return (
            <div key={`${index.symbol}-${idx}`} className="flex items-center space-x-4 px-4" data-testid={`ticker-item-${index.symbol}`}>
              <span className="font-semibold text-white">{index.name}</span>
              <span className="text-gray-300">{index.value.toLocaleString()}</span>
              <span
                className={`font-semibold ${
                  isPositive ? "text-green-500" : "text-red-500"
                }`}
              >
                {isPositive ? "+" : ""}{index.changePercent}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarketTicker;