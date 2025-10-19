import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-black/20 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8 mb-6">
          <div>
            <h3 className="text-lg font-bold mb-3 gradient-text">StockSense</h3>
            <p className="text-sm text-gray-400">
              Your comprehensive Indian stock market analyzer for NSE & BSE
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-gray-300">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>About Us</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>Contact</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-3 text-gray-300">Data Sources</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>National Stock Exchange (NSE)</li>
              <li>Bombay Stock Exchange (BSE)</li>
              <li>Market Data Providers</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500 text-center sm:text-left">
            <strong>Disclaimer:</strong> Data provided for educational purposes only. Not financial advice.
          </p>
          <p className="text-xs text-gray-400 flex items-center">
            Made with <Heart className="w-3 h-3 mx-1 text-red-500" fill="currentColor" /> by StockSense Team
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
