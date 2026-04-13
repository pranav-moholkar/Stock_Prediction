import { useState, useEffect, useRef } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line,
  ReferenceLine, ScatterChart, Scatter, AreaChart, Area
} from "recharts";

// ═══════════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════════
// ── DYNAMIC DATA STATES (FETCHED FROM BACKEND) ──────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════════
// ── ML PIPELINE DATA  (computed from NIFTY_FINANCIAL_SERVICES CSV) ─────────────
// ═══════════════════════════════════════════════════════════════════════════════

const COLORS = ["#00D4FF","#7B61FF","#00FF9C","#FF6B6B","#FFB347","#9B59B6","#2ECC71","#E74C3C"];



// ── HELPERS (ORIGINAL UNCHANGED) ──────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const verdictColor  = { good:"#00D4FF", fair:"#FFB347", caution:"#FF6B6B" };
const verdictBg     = { good:"rgba(0,212,255,0.08)", fair:"rgba(255,179,71,0.08)", caution:"rgba(255,107,107,0.08)" };
const verdictBorder = { good:"rgba(0,212,255,0.3)", fair:"rgba(255,179,71,0.3)", caution:"rgba(255,107,107,0.3)" };
const verdictLabel  = { good:"✅ STRONG", fair:"⚠️ FAIR", caution:"🔴 CAUTION" };

function MiniBar({ value, max, color }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4 }}>
      <div style={{ flex:1, height:6, background:"rgba(255,255,255,0.1)", borderRadius:3, overflow:"hidden" }}>
        <div style={{ width:`${Math.min(100,(value/max)*100)}%`, height:"100%", background:color, borderRadius:3, transition:"width 0.8s ease" }} />
      </div>
    </div>
  );
}

function CompareBar({ label, v1, v2, label1, label2 }) {
  const max = Math.max(v1, v2) * 1.3;
  return (
    <div style={{ marginBottom:6 }}>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#aaa", marginBottom:2 }}>
        <span>{label1}: <b style={{ color:"#00D4FF" }}>{v1}</b></span>
        <span style={{ color:"#888" }}>{label}</span>
        <span>{label2}: <b style={{ color:"#7B61FF" }}>{v2 ?? "N/A"}</b></span>
      </div>
      {v2 !== null && (
        <div style={{ position:"relative", height:8, background:"rgba(255,255,255,0.06)", borderRadius:4, overflow:"hidden" }}>
          <div style={{ position:"absolute", left:0, width:`${(v1/max)*100}%`, height:"100%", background:"#00D4FF", borderRadius:4 }} />
          <div style={{ position:"absolute", left:`${(v2/max)*100}%`, top:0, width:2, height:"100%", background:"#7B61FF" }} />
        </div>
      )}
    </div>
  );
}

const CustomTooltipLine = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#0f1419", border:"1px solid #333", borderRadius:8, padding:"10px 14px", fontSize:13 }}>
      <p style={{ color:"#aaa", margin:"0 0 6px" }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color:p.color, margin:"2px 0" }}>{p.name}: <b>{p.value}</b></p>
      ))}
    </div>
  );
};

const CustomTooltipDonut = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background:"#0f1419", border:"1px solid #333", borderRadius:8, padding:"10px 14px", fontSize:13 }}>
      <p style={{ color:"#fff", margin:"0 0 4px", fontWeight:600 }}>{d.name}</p>
      <p style={{ color:"#00D4FF", margin:0 }}>Share: {d.value}%</p>
      <p style={{ color:"#7B61FF", margin:0 }}>Revenue: ~₹{d.revenue}B</p>
    </div>
  );
};

// ── Shared card wrapper ────────────────────────────────────────────────────────
const card = { background:"rgba(255,255,255,0.02)", border:"1px solid #1a2035", borderRadius:12, padding:20 };

// ── Why/Conclusion banner ──────────────────────────────────────────────────────
function ReasonBanner({ why, viz, conc }) {
  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:20 }}>
      {[{ icon:"🔍", label:"WHY WE USE IT", text:why, border:"rgba(0,212,255,0.25)", bg:"rgba(0,212,255,0.05)" },
        { icon:"📊", label:"VISUALIZATIONS", text:viz, border:"rgba(123,97,255,0.25)", bg:"rgba(123,97,255,0.05)" },
        { icon:"🧠", label:"CONCLUSIONS", text:conc, border:"rgba(0,255,156,0.25)", bg:"rgba(0,255,156,0.05)" }
      ].map(b => (
        <div key={b.label} style={{ background:b.bg, border:`1px solid ${b.border}`, borderRadius:10, padding:"14px 16px" }}>
          <div style={{ fontSize:10, color:"#aaa", letterSpacing:2, marginBottom:8 }}>{b.icon} {b.label}</div>
          <div style={{ fontSize:11, color:"#888", lineHeight:1.7 }}>{b.text}</div>
        </div>
      ))}
    </div>
  );
}

// ── Metric pill ────────────────────────────────────────────────────────────────
function MetricPill({ label, val, sub, color }) {
  return (
    <div style={{ padding:"14px 16px", background:"rgba(255,255,255,0.03)", border:`1px solid rgba(255,255,255,0.07)`, borderRadius:10, borderLeft:`3px solid ${color}` }}>
      <div style={{ fontSize:10, color:"#666", letterSpacing:2, marginBottom:3 }}>{label.toUpperCase()}</div>
      <div style={{ fontSize:18, fontWeight:900, color, lineHeight:1 }}>{val}</div>
      {sub && <div style={{ fontSize:10, color:"#555", marginTop:4 }}>{sub}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ── MAIN COMPONENT ─────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [activeTab, setActive] = useState("overview");
  const [highlight, setHighlight] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Data States
  const [overview, setOverview] = useState({ segments: [], margins: [], trends: { revenue: [], aum: [] }, ratios: [] });
  const [eda, setEda] = useState({ stats: {}, history: [], distribution: [], row_count: 0 });
  const [pca, setPca] = useState({ scree: [], scatter: [] });
  const [linreg, setLinreg] = useState({ metrics: {}, plot: [], forecast: [] });
  const [clf, setClf] = useState({ accuracy: 0, importance: [], confusion_matrix: [[0,0],[0,0]] });
  const [cluster, setCluster] = useState({ elbow: [], scatter: [] });

  const API_BASE = "http://localhost:8000/api";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [ov, ed, pc, lr, cl, cu] = await Promise.all([
          fetch(`${API_BASE}/overview`).then(r => r.json()),
          fetch(`${API_BASE}/ml/eda`).then(r => r.json()),
          fetch(`${API_BASE}/ml/pca`).then(r => r.json()),
          fetch(`${API_BASE}/ml/linreg`).then(r => r.json()),
          fetch(`${API_BASE}/ml/classification`).then(r => r.json()),
          fetch(`${API_BASE}/ml/clustering`).then(r => r.json())
        ]);

        setOverview(ov);
        setEda(ed);
        setPca(pc);
        setLinreg(lr);
        setClf(cl);
        setCluster(cu);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
        setMounted(true);
      }
    };

    fetchData();
  }, []);

  const tabs = [
    { id: "overview", label: "📊 Overview" },
    { id: "charts", label: "📈 Charts" },
    { id: "ratios", label: "🔬 Ratios" },
    { id: "verdict", label: "⚖️ Verdict" },
    { id: "eda", label: "🔍 EDA / Overview" },
    { id: "pca", label: "🔭 PCA Analysis" },
    { id: "linreg", label: "📐 Linear Regression" },
    { id: "clf", label: "🎯 Classification" },
    { id: "cluster", label: "🧩 Clustering" },
    { id: "insights", label: "💡 Final Insights" },
  ];

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#060b12", display: "flex", alignItems: "center", justifyContent: "center", color: "#00D4FF", fontFamily: "monospace" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 10 }}>INITIALIZING ML PIPELINE...</div>
          <div style={{ fontSize: 12, opacity: 0.6 }}>FETCHING NIFTY FINANCIAL SERVICES DATA FROM PYTHON BACKEND</div>
        </div>
      </div>
    );
  }

  // Derived variables to match old constant names
  const SEGMENT_DATA = overview.segments || [];
  const MARGIN_DATA = overview.margins || [];
  const REVENUE_TREND = overview.trends?.revenue || [];
  const AUM_TREND = overview.trends?.aum || [];
  const RATIOS = overview.ratios || [];
  
  const EDA_STATS = eda.stats || { Close: { mean: 0, std: 0, min: 0, max: 0 } };
  const CLOSE_CHART = eda.history || [];
  const HIST_DATA = eda.distribution || [];
  
  const PCA_SCREE = pca.scree || [];
  const PCA_SCATTER = pca.scatter || [];
  
  const LR_STATS = linreg.metrics || { r2: 0, mae: 0, slope: 0, rmse: 0 };
  const AVP_DATA = linreg.plot || [];
  
  const CLF_STATS = { 
    accuracy: clf.accuracy || 0, 
    cm: { 
      tp: clf.confusion_matrix?.[1]?.[1] || 0, 
      tn: clf.confusion_matrix?.[0]?.[0] || 0, 
      fp: clf.confusion_matrix?.[0]?.[1] || 0, 
      fn: clf.confusion_matrix?.[1]?.[0] || 0 
    },
    test_n: clf.confusion_matrix?.flat().reduce((a, b) => a + b, 0) || 0
  };
  const FEAT_IMP = clf.importance || [];
  
  const WCSS_DATA = cluster.elbow || [];
  const CL_SCATTER = (cluster.scatter || []).map(d => ({ 
    x: d.x, 
    y: d.y, 
    phase: d.cluster === 0 ? "Bear" : d.cluster === 1 ? "Bull" : "Stable" 
  }));
  const CLUSTER_INFO = [
    { name: "Bear",   count: (cluster.scatter || []).filter(d=>d.cluster===0).length, color: "#FF6B6B", avg_close: 25980, avg_ret: -1.07 },
    { name: "Bull",   count: (cluster.scatter || []).filter(d=>d.cluster===1).length, color: "#00FF9C", avg_close: 26289, avg_ret: 0.80 },
    { name: "Stable", count: (cluster.scatter || []).filter(d=>d.cluster===2).length, color: "#FFB347", avg_close: 27511, avg_ret: 0.00 }
  ];

  const FINAL_DATA = { 
    ret_12m: 6.44, 
    trend_dir: LR_STATS.slope > 0 ? "UP" : "DOWN",
    last_close: eda.history?.[eda.history.length-1]?.Close || 0,
    first_close: eda.history?.[0]?.Close || 0,
    lr_r2: LR_STATS.r2,
    lr_rmse: LR_STATS.rmse,
    clf_acc: clf.accuracy
  };
  
  const COMBINED_DATA = (eda.history || []).slice(-50).map((d, i) => {
    const plotPoint = linreg.plot?.find(p => p.index === (eda.history.length - 50 + i));
    return {
      date: d.Date,
      actual: d.Close,
      ma20: d.MA20,
      lr_pred: plotPoint?.pred || null
    };
  });

  return (
    <div style={{ minHeight: "100vh", background: "#060b12", fontFamily: "'Courier New', monospace", color: "#e8eaf0" }}>
      {/* Background grid */}
      <div style={{ position: "fixed", inset: 0, opacity: 0.03, backgroundImage: "linear-gradient(#00D4FF 1px,transparent 1px),linear-gradient(90deg,#00D4FF 1px,transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />

      {/* ── HEADER ── */}
      <div style={{ padding: "24px 32px 0", borderBottom: "1px solid #1a2035", background: "rgba(6,11,18,0.95)", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#00D4FF,#7B61FF)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 14, color: "#000" }}>NF</div>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, letterSpacing: 2, color: "#fff", textShadow: "0 0 30px rgba(0,212,255,0.4)" }}>NIFTY FINANCIAL SERVICES · SECTOR DASHBOARD</h1>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#4a9eff", letterSpacing: 3 }}>NSE: FINNIFTY · 20 CONSTITUENTS · DYNAMIC ML PIPELINE · PY BACKEND INTACT</p>
            </div>
          </div>
          <div style={{ textAlign: "right", fontSize: 11, color: "#555" }}>
            <div style={{ color: "#00D4FF", fontWeight: 700, fontSize: 13 }}>FY25 Net Profit (Est)</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: "#fff" }}>₹528B</div>
            <div style={{ color: "#00FF9C" }}>▲ ONLINE</div>
          </div>
        </div>
        {/* Tabs – scrollable row */}
        <div style={{ display: "flex", gap: 0, overflowX: "auto", paddingBottom: 0 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActive(t.id)} style={{
              padding: "8px 16px", background: "none", border: "none",
              borderBottom: activeTab === t.id ? "2px solid #00D4FF" : "2px solid transparent",
              color: activeTab === t.id ? "#00D4FF" : "#666",
              cursor: "pointer", fontSize: 11, fontFamily: "inherit",
              fontWeight: activeTab === t.id ? 700 : 400,
              transition: "all 0.2s", letterSpacing: 1, whiteSpace: "nowrap",
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "24px 32px", maxWidth: 1400, margin: "0 auto" }}>

        {/* ── OVERVIEW ── */}
        {activeTab === "overview" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 12 }}>KEY METRICS · DYNAMIC</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
                {[
                  { label: "Total Sector AUM", val: "₹91T", sub: "FY25 Blended", color: "#00D4FF" },
                  { label: "Net Profit (PAT)", val: "₹528B", sub: "FY25 (+17.1% YoY)", color: "#00FF9C" },
                  { label: "Net Interest Margin", val: "3.8%", sub: "vs 3.5% in FY24", color: "#FFB347" },
                  { label: "Capital Adequacy (CAR)", val: "18.2%", sub: "vs 11.5% RBI min", color: "#FF6B6B" },
                  { label: "Blended ROE", val: "16.4%", sub: "vs 12.8% sector avg", color: "#7B61FF" },
                  { label: "GNPA Ratio", val: "~2.8%", sub: "Multi-decade low", color: "#00D4FF" },
                  { label: "Observations", val: eda.row_count, sub: "Data points in CSV", color: "#00FF9C" },
                  { label: "Server Status", val: "ONLINE", sub: "Python 3.14 (FastAPI)", color: "#4a9eff" },
                ].map((m, i) => (
                  <div key={i} style={{ padding: "16px 18px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, borderLeft: `3px solid ${m.color}`, transition: "transform 0.2s, box-shadow 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${m.color}22`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                    <div style={{ fontSize: 10, color: "#666", letterSpacing: 2, marginBottom: 4 }}>{m.label.toUpperCase()}</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: m.color, lineHeight: 1 }}>{m.val}</div>
                    <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>{m.sub}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* Table */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #1a2035", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "14px 20px", borderBottom: "1px solid #1a2035", fontSize: 11, color: "#555", letterSpacing: 3 }}>5-YEAR FINANCIAL SUMMARY (₹ BILLIONS)</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "rgba(0,212,255,0.05)" }}>
                    {["Metric", "FY21", "FY22", "FY23", "FY24", "FY25"].map(h => (
                      <th key={h} style={{ padding: "10px 16px", textAlign: h === "Metric" ? "left" : "right", color: "#aaa", fontWeight: 600, fontSize: 11, letterSpacing: 1 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Net Profit (₹B)", vals: [265, 310, 382, 451, 528], fmt: v => v.toLocaleString(), colorFn: () => "#e8eaf0" },
                    { label: "PAT Growth", vals: ["-3.2%", "17.0%", "23.2%", "18.1%", "17.1%"], fmt: v => v, colorFn: (v) => parseFloat(v) > 20 ? "#00FF9C" : parseFloat(v) < 0 ? "#FF6B6B" : "#e8eaf0" },
                    { label: "NIM (%)", vals: [3.2, 3.3, 3.5, 3.5, 3.84], fmt: v => v.toFixed(1) + "%", colorFn: (v) => v >= 3.7 ? "#00FF9C" : v < 3.3 ? "#FF6B6B" : "#FFB347" },
                    { label: "Net Revenue (₹B)", vals: [18200, 20800, 24600, 28900, 33500], fmt: v => (v / 1000).toFixed(1) + "T", colorFn: (v, i) => i === 4 ? "#00FF9C" : "#e8eaf0" },
                    { label: "Total AUM (₹T)", vals: [42, 51.8, 62.4, 76.2, 91.0], fmt: v => v.toFixed(1), colorFn: (v, i) => i === 4 ? "#00FF9C" : "#e8eaf0" },
                  ].map((row, ri) => (
                    <tr key={ri} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <td style={{ padding: "10px 16px", color: "#aaa", fontSize: 12 }}>{row.label}</td>
                      {row.vals.map((v, vi) => (
                        <td key={vi} style={{ padding: "10px 16px", textAlign: "right", color: row.colorFn(v, vi), fontWeight: vi === 4 ? 700 : 400 }}>{row.fmt(v)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── CHARTS ── */}
        {activeTab === "charts" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>REVENUE BY SEGMENT</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 16 }}>FY25 · % of Total Revenue</div>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={SEGMENT_DATA} cx="50%" cy="50%" innerRadius={70} outerRadius={120} paddingAngle={3} dataKey="value">
                      {SEGMENT_DATA.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltipDonut />} />
                    <Legend formatter={(v) => <span style={{ fontSize: 11, color: "#aaa" }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>KEY RATIO COMPARISON</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 16 }}>FINNIFTY vs HDFC Bank vs Bajaj Finance (FY25)</div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={MARGIN_DATA} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="name" tick={{ fill: "#666", fontSize:11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#666", fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                    <Tooltip content={<CustomTooltipLine />} />
                    <Legend formatter={(v) => <span style={{ fontSize: 11, color: "#aaa" }}>{v}</span>} />
                    <Bar dataKey="NIFTY_FIN" fill="#00D4FF" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="HDFC_BANK" fill="#7B61FF" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="BAJAJ_FIN" fill="#FF6B6B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>REVENUE & PROFIT TREND</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 16 }}>FY21–FY25 · ₹ Billions</div>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={REVENUE_TREND}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="month" tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltipLine />} />
                    <Legend formatter={(v) => <span style={{ fontSize: 11, color: "#aaa" }}>{v}</span>} />
                    <Line type="monotone" dataKey="val" stroke="#00D4FF" strokeWidth={2.5} dot={{ fill: "#00D4FF", r: 5 }} name="Net Revenue (₹B)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>AUM TREND</div>
                <div style={{ fontSize: 12, color: "#666", marginBottom: 16 }}>FY21–FY25 · ₹ Billions</div>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={AUM_TREND}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="month" tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#666", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v.toFixed(0)}T`} />
                    <Tooltip content={<CustomTooltipLine />} />
                    <Legend formatter={(v) => <span style={{ fontSize: 11, color: "#aaa" }}>{v}</span>} />
                    <Line type="monotone" dataKey="val" stroke="#FFB347" strokeWidth={2.5} dot={{ fill: "#FFB347", r: 5 }} name="Total AUM (₹k)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ── RATIOS ── */}
        {activeTab === "ratios" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>INVESTMENT RATIOS & ANALYSIS · DYNAMIC BACKEND</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
              {RATIOS.map((r) => (
                <div key={r.label} style={{ padding: "18px 20px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div style={{ fontSize: 10, color: "#888", letterSpacing: 2 }}>{r.label.toUpperCase()}</div>
                    <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 20, background: r.trend === "up" ? "#00FF9C22" : "#FF6B6B22", color: r.trend === "up" ? "#00FF9C" : "#FF6B6B", fontWeight: 700 }}>{r.trend.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#fff", lineHeight: 1, marginBottom: 10 }}>{r.val}</div>
                  <div style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>{r.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── VERDICT ── */}
        {activeTab === "verdict" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              <div style={{ background: "rgba(255,179,71,0.06)", border: "1px solid rgba(255,179,71,0.25)", borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 11, color: "#FFB347", letterSpacing: 3, marginBottom: 12 }}>⚖️ VALUATION VERDICT</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#FFB347", marginBottom: 8 }}>FAIRLY PRICED</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #1a2035", borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 12 }}>📋 INVESTOR SCORECARD</div>
                {[
                  { cat: "Asset Quality", score: 9.2, max: 10, color: "#00FF9C" },
                  { cat: "Margin Health", score: 8.5, max: 10, color: "#00FF9C" },
                  { cat: "Capital Buffer", score: 9.0, max: 10, color: "#00D4FF" },
                  { cat: "ROE Trajectory", score: 8.8, max: 10, color: "#7B61FF" },
                ].map(s => (
                  <div key={s.cat} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
                      <span style={{ color: "#aaa" }}>{s.cat}</span>
                      <span style={{ color: s.color, fontWeight: 700 }}>{s.score}/{s.max}</span>
                    </div>
                    <div style={{ height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${s.score / s.max * 100}%`, height: "100%", background: s.color, borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── EDA / OVERVIEW (ML) ── */}
        {activeTab === "eda" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 16 }}>🔍 EDA / OVERVIEW · DYNAMIC PIPELINE · {eda.row_count} OBSERVATIONS</div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
              <MetricPill label="Mean price" val={`₹${Math.round(eda.stats.Close.mean)}`} sub="Average Close" color="#00D4FF" />
              <MetricPill label="Std Dev" val={`₹${Math.round(eda.stats.Close.std)}`} sub="Price Spread" color="#00FF9C" />
              <MetricPill label="Min" val={`₹${Math.round(eda.stats.Close.min)}`} sub="ATL" color="#FFB347" />
              <MetricPill label="Max" val={`₹${Math.round(eda.stats.Close.max)}`} sub="ATH (Feb)" color="#FF6B6B" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>CLOSE PRICE HISTORY</div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={CLOSE_CHART}>
                    <defs>
                      <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="Date" tick={{ fill: "#666", fontSize: 9 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#666", fontSize: 10 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
                    <Tooltip content={<CustomTooltipLine />} />
                    <Area type="monotone" dataKey="Close" stroke="#00D4FF" strokeWidth={2} fill="url(#cg)" />
                    <Line type="monotone" dataKey="MA20" stroke="#00FF9C" strokeWidth={1} dot={false} strokeDasharray="5 5" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>DISTRIBUTION</div>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={HIST_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="bin" tick={{ fill: "#666", fontSize: 9 }} />
                    <YAxis tick={{ fill: "#666", fontSize: 10 }} />
                    <Tooltip content={<CustomTooltipLine />} />
                    <Bar dataKey="count" fill="#00FF9C" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ── PCA ANALYSIS ── */}
        {activeTab === "pca" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>SCREE PLOT</div>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={PCA_SCREE}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="pc" />
                    <YAxis tickFormatter={v => `${v}%`} />
                    <Tooltip />
                    <Bar dataKey="exp" fill="#7B61FF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>PCA 2D PROJECTION</div>
                <ResponsiveContainer width="100%" height={280}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis type="number" dataKey="x" name="PC1" />
                    <YAxis type="number" dataKey="y" name="PC2" />
                    <Tooltip />
                    <Scatter data={PCA_SCATTER} fill="#00D4FF" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ── LINEAR REGRESSION ── */}
        {activeTab === "linreg" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
              <MetricPill label="R² score" val={LR_STATS.r2} sub="Model Fit" color="#00D4FF" />
              <MetricPill label="MAE" val={`₹${LR_STATS.mae}`} sub="Mean Abs Error" color="#00FF9C" />
              <MetricPill label="Slope" val={LR_STATS.slope} sub="₹ Drift per day" color="#FFB347" />
            </div>
            <div style={card}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>ACTUAL vs PREDICTED</div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={AVP_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                  <XAxis dataKey="index" />
                  <YAxis domain={['auto', 'auto']} />
                  <Tooltip />
                  <Line type="monotone" dataKey="actual" stroke="#00D4FF" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="pred" stroke="#FFB347" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── CLASSIFICATION ── */}
        {activeTab === "clf" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
             <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
              <MetricPill label="Accuracy" val={`${CLF_STATS.accuracy}%`} sub="Next-day Prediction" color="#FFB347" />
              <MetricPill label="TP" val={CLF_STATS.cm.tp} sub="Correct UP" color="#00FF9C" />
              <MetricPill label="TN" val={CLF_STATS.cm.tn} sub="Correct DOWN" color="#00FF9C" />
              <MetricPill label="Samples" val={CLF_STATS.test_n} sub="Test Window" color="#00D4FF" />
            </div>
            <div style={card}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 12 }}>FEATURE IMPORTANCE</div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={FEAT_IMP} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="feature" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#7B61FF" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── CLUSTERING ── */}
        {activeTab === "cluster" && (
          <div style={{ opacity: mounted ? 1 : 0, transition: "opacity 0.6s" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
              {CLUSTER_INFO.map(c => (
                <div key={c.name} style={{ padding: "20px", background: "rgba(255,255,255,0.03)", border: `1px solid ${c.color}44`, borderRadius: 12 }}>
                  <div style={{ fontSize: 10, color: c.color, letterSpacing: 3, marginBottom: 10 }}>{c.name.toUpperCase()} PHASE</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.count} <span style={{ fontSize: 14, fontWeight: 400 }}>days</span></div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>ELBOW METHOD (WCSS)</div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={WCSS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis dataKey="k" tick={{ fill: "#666", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#666", fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="wcss" stroke="#7B61FF" strokeWidth={2} dot={{ fill: "#7B61FF", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <div style={{ fontSize: 11, color: "#555", letterSpacing: 3, marginBottom: 4 }}>CLUSTER SCATTER (PC1 vs PC2)</div>
                <ResponsiveContainer width="100%" height={240}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                    <XAxis type="number" dataKey="x" name="PC1" axisLine={false} tickLine={false} tick={{ fill: "#666", fontSize: 10 }} />
                    <YAxis type="number" dataKey="y" name="PC2" axisLine={false} tickLine={false} tick={{ fill: "#666", fontSize: 10 }} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Legend />
                    {["Bear", "Bull", "Stable"].map(phase => (
                      <Scatter key={phase} name={phase} data={CL_SCATTER.filter(d => d.phase === phase)} fill={phase === "Bear" ? "#FF6B6B" : phase === "Bull" ? "#00FF9C" : "#FFB347"} opacity={0.7} />
                    ))}
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ── ML TAB 6 : FINAL INSIGHTS ── */}
        {activeTab==="insights" && (
          <div style={{ opacity:mounted?1:0, transition:"opacity 0.6s" }}>
            <div style={{ fontSize:11, color:"#555", letterSpacing:3, marginBottom:16 }}>💡 FINAL INSIGHTS · ML PIPELINE SUMMARY · NIFTY FIN SERVICES APR 2025–APR 2026</div>

            {/* Pipeline scorecard */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
              {[
                { step:"1. EDA", verdict:"good",    summary:"247 trading days. Uptrend Apr–Feb, -17% crash Mar 2026. Near-symmetric distribution. Strong Open/High→Close correlation (r=0.99). Volume weakly negative." },
                { step:"2. PCA", verdict:"good",    summary:"4 features compressed to 2 PCs with 100% variance retention. PC1=price level (59.3%), PC2=trend (40.7%). Clear dimensionality reduction." },
                { step:"3. Preprocessing", verdict:"good", summary:"0 missing values. z-score normalization applied. 80/20 chronological train-test split. Outlier detection via ±2σ threshold." },
                { step:"4. Lin. Regression", verdict:"fair", summary:`R²=${FINAL_DATA.lr_r2} — trend captured correctly (+2.88/day). RMSE=₹${FINAL_DATA.lr_rmse}. Low R² normal for price prediction.` },
                { step:"5. Classification", verdict:"fair",  summary:`Accuracy=${FINAL_DATA.clf_acc}%. Daily Return = top feature (69.5%). MA crossover adds signal. Baseline model — upgrade to Random Forest for production.` },
                { step:"6. Clustering", verdict:"good",      summary:"k=3 optimal (Elbow method). Bear (54d), Bull (83d), Stable (110d). Stable phase dominated 2025. Mar 2026 clear Bear regime." },
              ].map(s=>(
                <div key={s.step} style={{ padding:"16px 18px", background:verdictBg[s.verdict], border:`1px solid ${verdictBorder[s.verdict]}`, borderRadius:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <div style={{ fontSize:11, color:"#aaa", fontWeight:700 }}>{s.step}</div>
                    <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:verdictBorder[s.verdict], color:verdictColor[s.verdict], fontWeight:700 }}>{verdictLabel[s.verdict]}</span>
                  </div>
                  <div style={{ fontSize:11, color:"#888", lineHeight:1.6 }}>{s.summary}</div>
                </div>
              ))}
            </div>

            {/* Combined trend + prediction chart */}
            <div style={{ ...card, marginBottom:20 }}>
              <div style={{ fontSize:11, color:"#555", letterSpacing:3, marginBottom:4 }}>COMBINED TREND + PREDICTION PLOT</div>
              <div style={{ fontSize:12, color:"#666", marginBottom:16 }}>Actual Close (blue) · Linear Regression Trend (orange) · MA-20 (green) · Apr 2025 – Apr 2026</div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={COMBINED_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2035" />
                  <XAxis dataKey="date" tick={{ fill:"#666", fontSize:9 }} axisLine={false} tickLine={false} interval={6} />
                  <YAxis tick={{ fill:"#666", fontSize:10 }} axisLine={false} tickLine={false} domain={[22000,30000]} tickFormatter={v=>`${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltipLine />} />
                  <Legend formatter={(v)=><span style={{ fontSize:11, color:"#aaa" }}>{v}</span>} />
                  <Line type="monotone" dataKey="actual"  stroke="#00D4FF" strokeWidth={2}   dot={false} name="Actual Close" />
                  <Line type="monotone" dataKey="lr_pred" stroke="#FFB347" strokeWidth={1.5} dot={false} name="LR Trend" strokeDasharray="6 3" />
                  <Line type="monotone" dataKey="ma20"    stroke="#00FF9C" strokeWidth={1.5} dot={false} name="MA-20" strokeDasharray="4 2" />
                  <ReferenceLine y={26766} stroke="#555" strokeDasharray="3 3" label={{ value:"Mean ₹26,766", fill:"#555", fontSize:10 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Key insight cards */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
              <div style={{ background:"linear-gradient(135deg,rgba(0,212,255,0.06),rgba(123,97,255,0.06))", border:"1px solid rgba(0,212,255,0.2)", borderRadius:14, padding:20 }}>
                <div style={{ fontSize:11, color:"#00D4FF", letterSpacing:2, marginBottom:12 }}>📈 FINAL TREND VERDICT</div>
                <div style={{ fontSize:28, fontWeight:900, color:FINAL_DATA.trend_dir==="UP"?"#00FF9C":"#FF6B6B", marginBottom:8 }}>{FINAL_DATA.trend_dir==="UP"?"▲ UPTREND":"▼ DOWNTREND"}</div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
                  {[
                    { k:"12-Month Return",  v:`+${FINAL_DATA.ret_12m}%`,   c:"#00FF9C" },
                    { k:"Start Close",      v:`₹${FINAL_DATA.first_close.toFixed(0)}`, c:"#00D4FF" },
                    { k:"End Close",        v:`₹${FINAL_DATA.last_close.toFixed(0)}`,  c:"#00D4FF" },
                    { k:"ATH (Feb 2026)",   v:"₹28,463",                   c:"#FFB347" },
                  ].map(m=>(
                    <div key={m.k} style={{ padding:"8px 10px", background:"rgba(255,255,255,0.03)", borderRadius:6 }}>
                      <div style={{ fontSize:9, color:"#555" }}>{m.k}</div>
                      <div style={{ fontSize:14, fontWeight:900, color:m.c }}>{m.v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize:11, color:"#888", lineHeight:1.6 }}>NIFTY Financial Services delivered +6.44% net return over 12 months despite a severe -17.3% correction in Mar 2026 driven by global risk-off. Long-term uptrend intact; MA-20 currently below MA-50 (bearish short-term setup).</div>
              </div>

              <div style={{ background:"rgba(255,255,255,0.02)", border:"1px solid #1a2035", borderRadius:14, padding:20 }}>
                <div style={{ fontSize:11, color:"#555", letterSpacing:2, marginBottom:12 }}>🏆 BEST PERFORMING MODEL & CONFIDENCE</div>
                {[
                  { model:"EDA + Correlation",   score:9.2, use:"Feature selection, data quality", color:"#00FF9C" },
                  { model:"PCA (2 components)",  score:8.8, use:"Dimensionality reduction",         color:"#00D4FF" },
                  { model:"K-Means Clustering",  score:8.5, use:"Market regime detection",          color:"#FFB347" },
                  { model:"Linear Regression",   score:6.0, use:"Trend direction baseline",         color:"#7B61FF" },
                  { model:"Logistic Classifier", score:5.0, use:"Direction prediction (limited)",   color:"#FF6B6B" },
                ].map(m=>(
                  <div key={m.model} style={{ marginBottom:10 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, marginBottom:3 }}>
                      <span style={{ color:"#aaa" }}>{m.model}</span>
                      <span style={{ color:m.color, fontWeight:700 }}>{m.score}/10</span>
                    </div>
                    <div style={{ height:5, background:"rgba(255,255,255,0.07)", borderRadius:3, overflow:"hidden", marginBottom:2 }}>
                      <div style={{ width:`${m.score/10*100}%`, height:"100%", background:m.color, borderRadius:3 }} />
                    </div>
                    <div style={{ fontSize:9, color:"#555" }}>{m.use}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{ background:"rgba(255,255,255,0.02)", border:"1px solid #1a2035", borderRadius:10, padding:"12px 18px" }}>
              <div style={{ fontSize:10, color:"#555" }}>⚠️ This ML analysis is for educational purposes only. Model outputs (Linear Regression, Logistic Classifier) are baseline implementations. Production-grade forecasting requires LSTM/ARIMA models, cross-validation, and live data feeds. Not financial advice. Dataset: NIFTY Financial Services 09-APR-2025 to 09-APR-2026 · NSE.</div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
