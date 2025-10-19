from fastapi import FastAPI, APIRouter, Query, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import random


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Mock Data
INDIAN_COMPANIES = [
    {"symbol": "TCS", "name": "Tata Consultancy Services", "sector": "IT", "exchange": "NSE", "base_price": 3950, "marketCap": "14.5L Cr", "pe": 29.5, "dividend": 1.8},
    {"symbol": "RELIANCE", "name": "Reliance Industries", "sector": "Energy", "exchange": "NSE", "base_price": 2845, "marketCap": "19.2L Cr", "pe": 25.3, "dividend": 0.5},
    {"symbol": "INFY", "name": "Infosys", "sector": "IT", "exchange": "NSE", "base_price": 1685, "marketCap": "7.1L Cr", "pe": 27.8, "dividend": 2.1},
    {"symbol": "HDFCBANK", "name": "HDFC Bank", "sector": "Banking", "exchange": "NSE", "base_price": 1745, "marketCap": "13.3L Cr", "pe": 19.2, "dividend": 1.2},
    {"symbol": "ICICIBANK", "name": "ICICI Bank", "sector": "Banking", "exchange": "NSE", "base_price": 1285, "marketCap": "9.1L Cr", "pe": 18.5, "dividend": 1.5},
    {"symbol": "HINDUNILVR", "name": "Hindustan Unilever", "sector": "FMCG", "exchange": "NSE", "base_price": 2385, "marketCap": "5.6L Cr", "pe": 58.3, "dividend": 1.9},
    {"symbol": "BHARTIARTL", "name": "Bharti Airtel", "sector": "Telecom", "exchange": "NSE", "base_price": 1685, "marketCap": "9.8L Cr", "pe": 45.2, "dividend": 0.8},
    {"symbol": "ITC", "name": "ITC Limited", "sector": "FMCG", "exchange": "NSE", "base_price": 485, "marketCap": "6.1L Cr", "pe": 28.9, "dividend": 4.8},
    {"symbol": "WIPRO", "name": "Wipro", "sector": "IT", "exchange": "NSE", "base_price": 285, "marketCap": "1.6L Cr", "pe": 16.5, "dividend": 3.2},
    {"symbol": "SBIN", "name": "State Bank of India", "sector": "Banking", "exchange": "NSE", "base_price": 845, "marketCap": "7.5L Cr", "pe": 12.3, "dividend": 2.8},
    {"symbol": "LT", "name": "Larsen & Toubro", "sector": "Infrastructure", "exchange": "NSE", "base_price": 3685, "marketCap": "5.2L Cr", "pe": 32.1, "dividend": 1.1},
    {"symbol": "AXISBANK", "name": "Axis Bank", "sector": "Banking", "exchange": "NSE", "base_price": 1185, "marketCap": "3.7L Cr", "pe": 14.2, "dividend": 0.9},
    {"symbol": "MARUTI", "name": "Maruti Suzuki", "sector": "Automobile", "exchange": "NSE", "base_price": 12850, "marketCap": "3.9L Cr", "pe": 26.7, "dividend": 1.5},
    {"symbol": "KOTAKBANK", "name": "Kotak Mahindra Bank", "sector": "Banking", "exchange": "NSE", "base_price": 1885, "marketCap": "3.8L Cr", "pe": 17.8, "dividend": 0.7},
    {"symbol": "ASIANPAINT", "name": "Asian Paints", "sector": "Consumer Goods", "exchange": "NSE", "base_price": 2485, "marketCap": "2.4L Cr", "pe": 54.3, "dividend": 1.6},
    {"symbol": "SUNPHARMA", "name": "Sun Pharmaceutical", "sector": "Pharma", "exchange": "NSE", "base_price": 1785, "marketCap": "4.3L Cr", "pe": 39.2, "dividend": 1.2},
    {"symbol": "TATAMOTORS", "name": "Tata Motors", "sector": "Automobile", "exchange": "NSE", "base_price": 785, "marketCap": "3.1L Cr", "pe": 8.9, "dividend": 0.0},
    {"symbol": "TITAN", "name": "Titan Company", "sector": "Consumer Goods", "exchange": "NSE", "base_price": 3485, "marketCap": "3.1L Cr", "pe": 85.6, "dividend": 0.5},
    {"symbol": "NESTLEIND", "name": "Nestle India", "sector": "FMCG", "exchange": "NSE", "base_price": 2285, "marketCap": "2.2L Cr", "pe": 71.2, "dividend": 2.8},
    {"symbol": "POWERGRID", "name": "Power Grid Corporation", "sector": "Power", "exchange": "NSE", "base_price": 325, "marketCap": "2.3L Cr", "pe": 15.8, "dividend": 3.5},
    {"symbol": "HCLTECH", "name": "HCL Technologies", "sector": "IT", "exchange": "NSE", "base_price": 1885, "marketCap": "5.1L Cr", "pe": 28.3, "dividend": 2.9},
    {"symbol": "ULTRACEMCO", "name": "UltraTech Cement", "sector": "Cement", "exchange": "NSE", "base_price": 11250, "marketCap": "3.3L Cr", "pe": 42.5, "dividend": 0.8},
    {"symbol": "ADANIENT", "name": "Adani Enterprises", "sector": "Diversified", "exchange": "NSE", "base_price": 2485, "marketCap": "2.9L Cr", "pe": 152.3, "dividend": 0.1},
    {"symbol": "BAJFINANCE", "name": "Bajaj Finance", "sector": "Financial Services", "exchange": "NSE", "base_price": 7850, "marketCap": "4.8L Cr", "pe": 35.8, "dividend": 0.4},
    {"symbol": "TECHM", "name": "Tech Mahindra", "sector": "IT", "exchange": "NSE", "base_price": 1685, "marketCap": "1.6L Cr", "pe": 42.1, "dividend": 2.1},
    {"symbol": "ONGC", "name": "Oil & Natural Gas Corp", "sector": "Energy", "exchange": "NSE", "base_price": 285, "marketCap": "3.6L Cr", "pe": 8.5, "dividend": 5.2},
    {"symbol": "NTPC", "name": "NTPC Limited", "sector": "Power", "exchange": "NSE", "base_price": 385, "marketCap": "3.7L Cr", "pe": 18.2, "dividend": 3.8},
    {"symbol": "DRREDDY", "name": "Dr Reddy's Laboratories", "sector": "Pharma", "exchange": "NSE", "base_price": 1285, "marketCap": "2.1L Cr", "pe": 21.8, "dividend": 1.5},
    {"symbol": "M&M", "name": "Mahindra & Mahindra", "sector": "Automobile", "exchange": "NSE", "base_price": 2985, "marketCap": "3.7L Cr", "pe": 25.6, "dividend": 1.2},
    {"symbol": "JSWSTEEL", "name": "JSW Steel", "sector": "Metals", "exchange": "NSE", "base_price": 985, "marketCap": "2.4L Cr", "pe": 35.2, "dividend": 1.8}
]

def generate_stock_data(company):
    """Generate realistic stock data with price variations"""
    base = company["base_price"]
    variation = random.uniform(-5, 5)  # -5% to +5% variation
    current_price = round(base * (1 + variation / 100), 2)
    change = round(current_price - base, 2)
    change_percent = round((change / base) * 100, 2)
    volume = random.randint(100000, 10000000)
    
    # Generate historical data for charts
    historical = []
    price = base
    for i in range(30):  # 30 days of data
        daily_change = random.uniform(-2, 2)
        price = round(price * (1 + daily_change / 100), 2)
        historical.append({
            "date": (datetime.now(timezone.utc).timestamp() - (29-i) * 86400) * 1000,
            "price": price
        })
    
    return {
        "symbol": company["symbol"],
        "name": company["name"],
        "exchange": company["exchange"],
        "sector": company["sector"],
        "currentPrice": current_price,
        "change": change,
        "changePercent": change_percent,
        "volume": volume,
        "marketCap": company["marketCap"],
        "pe": company["pe"],
        "dividend": company["dividend"],
        "high52w": round(base * 1.25, 2),
        "low52w": round(base * 0.75, 2),
        "historical": historical,
        "lastUpdate": datetime.now(timezone.utc).isoformat()
    }

# Indices data
INDICES = [
    {"name": "Sensex", "symbol": "SENSEX", "value": 78542.18, "change": 345.67, "changePercent": 0.44},
    {"name": "Nifty 50", "symbol": "NIFTY50", "value": 23785.45, "change": 128.34, "changePercent": 0.54},
    {"name": "Bank Nifty", "symbol": "BANKNIFTY", "value": 51234.89, "change": -234.56, "changePercent": -0.46},
    {"name": "Nifty IT", "symbol": "NIFTYIT", "value": 38945.67, "change": 567.89, "changePercent": 1.48},
    {"name": "Nifty Pharma", "symbol": "NIFTYPHARMA", "value": 19876.23, "change": 123.45, "changePercent": 0.63}
]


@api_router.get("/")
async def root():
    return {"message": "StockSense API - Indian Market Analyzer"}

@api_router.get("/indices")
async def get_indices():
    """Get major market indices"""
    indices_with_history = []
    for idx in INDICES:
        history = []
        base_value = idx["value"]
        for i in range(30):
            daily_change = random.uniform(-1, 1)
            value = round(base_value * (1 + daily_change / 100), 2)
            history.append({
                "date": (datetime.now(timezone.utc).timestamp() - (29-i) * 86400) * 1000,
                "value": value
            })
        indices_with_history.append({**idx, "historical": history})
    return indices_with_history

@api_router.get("/companies")
async def get_companies(
    search: Optional[str] = None,
    sector: Optional[str] = None,
    exchange: Optional[str] = None,
    sort_by: Optional[str] = "name"
):
    """Get all companies with filters"""
    stocks = [generate_stock_data(company) for company in INDIAN_COMPANIES]
    
    # Apply filters
    if search:
        stocks = [s for s in stocks if search.lower() in s["name"].lower() or search.lower() in s["symbol"].lower()]
    if sector:
        stocks = [s for s in stocks if s["sector"] == sector]
    if exchange:
        stocks = [s for s in stocks if s["exchange"] == exchange]
    
    # Apply sorting
    if sort_by == "price":
        stocks.sort(key=lambda x: x["currentPrice"], reverse=True)
    elif sort_by == "change":
        stocks.sort(key=lambda x: x["changePercent"], reverse=True)
    elif sort_by == "volume":
        stocks.sort(key=lambda x: x["volume"], reverse=True)
    else:
        stocks.sort(key=lambda x: x["name"])
    
    return stocks

@api_router.get("/companies/{symbol}")
async def get_company(symbol: str):
    """Get single company details"""
    company = next((c for c in INDIAN_COMPANIES if c["symbol"] == symbol.upper()), None)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return generate_stock_data(company)

@api_router.get("/top-gainers")
async def get_top_gainers(limit: int = 5):
    """Get top gaining stocks"""
    stocks = [generate_stock_data(company) for company in INDIAN_COMPANIES]
    stocks.sort(key=lambda x: x["changePercent"], reverse=True)
    return stocks[:limit]

@api_router.get("/top-losers")
async def get_top_losers(limit: int = 5):
    """Get top losing stocks"""
    stocks = [generate_stock_data(company) for company in INDIAN_COMPANIES]
    stocks.sort(key=lambda x: x["changePercent"])
    return stocks[:limit]

@api_router.get("/sectors")
async def get_sectors():
    """Get sector performance"""
    sectors = {}
    for company in INDIAN_COMPANIES:
        sector = company["sector"]
        if sector not in sectors:
            sectors[sector] = {"sector": sector, "companies": [], "avgChange": 0}
        sectors[sector]["companies"].append(company["symbol"])
    
    result = []
    for sector_name, sector_data in sectors.items():
        stocks = [generate_stock_data(c) for c in INDIAN_COMPANIES if c["sector"] == sector_name]
        avg_change = sum(s["changePercent"] for s in stocks) / len(stocks)
        result.append({
            "sector": sector_name,
            "count": len(stocks),
            "avgChange": round(avg_change, 2),
            "topStocks": sorted(stocks, key=lambda x: x["changePercent"], reverse=True)[:3]
        })
    
    result.sort(key=lambda x: x["avgChange"], reverse=True)
    return result

@api_router.post("/compare")
async def compare_stocks(symbols: List[str]):
    """Compare multiple stocks"""
    if len(symbols) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 stocks can be compared")
    
    stocks = []
    for symbol in symbols:
        company = next((c for c in INDIAN_COMPANIES if c["symbol"] == symbol.upper()), None)
        if company:
            stocks.append(generate_stock_data(company))
    
    return stocks


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()