import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Companies from "./pages/Companies";
import StockDetail from "./pages/StockDetail";
import Compare from "./pages/Compare";
import Sectors from "./pages/Sectors";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Toaster } from "./components/ui/sonner";
import "@/App.css";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/stock/:symbol" element={<StockDetail />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/sectors" element={<Sectors />} />
        </Routes>
        <Footer />
        <Toaster />
      </BrowserRouter>
    </div>
  );
}

export default App;