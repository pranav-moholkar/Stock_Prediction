# Static Sector Data Constants (Nifty Financial Services)
# These are the domain-specific metrics used in various dashboard tabs

SEGMENT_DATA = [
    {"name": "Banking (PVT)", "value": 41.2, "color": "#00D4FF"},
    {"name": "HFCs / NBFCs",  "value": 28.5, "color": "#00FF9C"},
    {"name": "Insurance",      "value": 14.8, "color": "#FFB347"},
    {"name": "Asset Mgt",      "value": 9.5,  "color": "#7B61FF"},
    {"name": "Others",         "value": 6.0,  "color": "#666"}
]

MARGIN_DATA = [
    {"name": "NIM %",    "value": 3.84,  "sub": "+12 bps YoY",     "color": "#00D4FF"},
    {"name": "ROE %",    "value": 16.42, "sub": "Sector Average",   "color": "#00FF9C"},
    {"name": "PCR %",    "value": 72.80, "sub": "High Buffers",     "color": "#FFB347"},
    {"name": "CAR %",    "value": 18.25, "sub": "Well Capitalized", "color": "#7B61FF"}
]

FINANCIAL_TRENDS = {
    "revenue": [
        {"month": "Apr", "val": 10450}, {"month": "May", "val": 11200},
        {"month": "Jun", "val": 10800}, {"month": "Jul", "val": 12100},
        {"month": "Aug", "val": 11950}, {"month": "Sep", "val": 12600},
        {"month": "Oct", "val": 13400}, {"month": "Nov", "val": 12900},
        {"month": "Dec", "val": 14200}, {"month": "Jan", "val": 13850},
        {"month": "Feb", "val": 14900}, {"month": "Mar", "val": 15680}
    ],
    "aum": [
        {"month": "Apr", "val": 28.4}, {"month": "May", "val": 29.1},
        {"month": "Jun", "val": 28.9}, {"month": "Jul", "val": 30.5},
        {"month": "Aug", "val": 31.2}, {"month": "Sep", "val": 32.8},
        {"month": "Oct", "val": 33.4}, {"month": "Nov", "val": 34.1},
        {"month": "Dec", "val": 35.6}, {"month": "Jan", "val": 36.9},
        {"month": "Feb", "val": 38.2}, {"month": "Mar", "val": 40.2}
    ]
}

RATIOS = [
    {"label": "P/B Ratio",     "val": "2.84x",  "sub": "LTM Median",     "trend": "up"},
    {"label": "P/E Trailing",  "val": "21.4x",  "sub": "Sector Mean",     "trend": "down"},
    {"label": "Yield Assets",  "val": "9.42%",  "sub": "Avg. Loan Yield", "trend": "up"},
    {"label": "Cost-Income",   "val": "46.2%",  "sub": "Efficiency Met",  "trend": "down"}
]
