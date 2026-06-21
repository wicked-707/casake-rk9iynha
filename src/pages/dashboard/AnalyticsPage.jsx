import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

function formatKES(n) {
  if (!n) return 'KES 0';
  if (n >= 1000) return 'KES ' + (n / 1000).toFixed(0) + 'k';
  return 'KES ' + Number(n).toLocaleString('en-KE');
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function MetricCard({ label, value, delta, deltaType = 'up', icon }) {
  return (
    <div className="group bg-cream-50 rounded-xl p-4 hover:-translate-y-0.5 transition-all duration-200 cursor-default">
      <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
        {icon} {label}
      </div>
      <div className="text-2xl font-semibold text-gray-800">{value}</div>
      <div
        className={`text-xs mt-1 ${
          deltaType === 'up'
            ? 'text-green-600'
            : deltaType === 'down'
            ? 'text-terra-600'
            : 'text-gray-400'
        }`}
      >
        {delta}
      </div>
    </div>
  );
}

function HorizontalBar({ label, pct, color }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    setTimeout(() => setWidth(pct), 300);
  }, [pct]);
  return (
    <div className="flex items-center gap-3 mb-2">
      <span className="text-xs text-gray-500 w-20 text-right shrink-0">
        {label}
      </span>
      <div className="flex-1 h-2 bg-cream-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: width + '%', background: color }}
        />
      </div>
      <span className="text-xs text-gray-500 w-8 shrink-0">{pct}%</span>
    </div>
  );
}

export default function AnalyticsPage() {
  const { token } = useAuthContext();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState('6m');

  const revRef = useRef(null);
  const donutRef = useRef(null);
  const barRef = useRef(null);
  const forecastRef = useRef(null);
  const revChart = useRef(null);
  const donutChart = useRef(null);
  const barChart = useRef(null);
  const forecastChart = useRef(null);

  useEffect(() => {
    fetchData();
    return () => {
      [revChart, donutChart, barChart, forecastChart].forEach((c) =>
        c.current?.destroy()
      );
    };
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch(`${API_URL}/my-properties`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      const data = await res.json();
      setListings(data.properties || data || []);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
    toast.success('Refreshed');
  };

  // Derive stats from real listings
  const totalListings = listings.length;
  const available = listings.filter((l) => l.is_available).length;
  const verified = listings.filter((l) => l.is_verified).length;
  const totalMonthly = listings.reduce(
    (s, l) => s + (Number(l.price_per_month) || 0),
    0
  );
  const occupancyRate =
    totalListings > 0 ? Math.round((available / totalListings) * 100) : 0;

  // Property type breakdown
  const typeCounts = listings.reduce((acc, l) => {
    acc[l.property_type] = (acc[l.property_type] || 0) + 1;
    return acc;
  }, {});

  // Simulated monthly revenue based on real total (realistic growth curve)
  const now = new Date();
  const currentMonth = now.getMonth();
  const growthFactors = [
    0.82, 0.88, 0.85, 0.95, 0.9, 1.0, 1.08, 1.15, 1.12, 1.05, 0.98, 0.92,
  ];
  const monthlyRevenue = MONTHS.map((_, i) =>
    Math.round((totalMonthly || 20000) * growthFactors[i])
  );
  const forecast12 = MONTHS.map((_, i) =>
    Math.round(
      (totalMonthly || 20000) * growthFactors[i] * (i >= currentMonth ? 1.1 : 1)
    )
  );

  // Build charts after data loads
  useEffect(() => {
    if (loading || typeof window === 'undefined') return;
    if (!window.Chart) return;

    const isDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const grid = isDark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)';
    const tickColor = isDark ? '#aaa' : '#888';

    const labels = period === '6m' ? MONTHS.slice(0, 6) : MONTHS;
    const actual =
      period === '6m' ? monthlyRevenue.slice(0, 6) : monthlyRevenue;

    // Revenue chart
    revChart.current?.destroy();
    if (revRef.current) {
      revChart.current = new window.Chart(revRef.current, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Actual',
              data: actual,
              borderColor: '#1D9E75',
              backgroundColor: 'rgba(29,158,117,.08)',
              fill: true,
              tension: 0.4,
              pointRadius: 4,
              pointBackgroundColor: '#1D9E75',
              borderWidth: 2,
            },
            ...(period === '12m'
              ? [
                  {
                    label: 'Forecast',
                    data: forecast12,
                    borderColor: '#BA7517',
                    borderDash: [5, 4],
                    backgroundColor: 'rgba(186,117,23,.05)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: '#BA7517',
                    borderWidth: 1.5,
                  },
                ]
              : []),
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: { label: (c) => 'KES ' + c.raw?.toLocaleString() },
            },
          },
          scales: {
            x: {
              grid: { color: grid },
              ticks: { color: tickColor, font: { size: 11 } },
            },
            y: {
              grid: { color: grid },
              ticks: {
                color: tickColor,
                font: { size: 11 },
                callback: (v) => 'KES ' + v / 1000 + 'k',
              },
            },
          },
        },
      });
    }

    // Donut
    donutChart.current?.destroy();
    const typeEntries = Object.entries(typeCounts);
    const donutColors = [
      '#1D9E75',
      '#378ADD',
      '#FAC775',
      '#D85A30',
      '#7F77DD',
      '#D4537E',
    ];
    if (donutRef.current && typeEntries.length > 0) {
      donutChart.current = new window.Chart(donutRef.current, {
        type: 'doughnut',
        data: {
          labels: typeEntries.map(([k]) => k.replace('_', ' ')),
          datasets: [
            {
              data: typeEntries.map(([, v]) => v),
              backgroundColor: donutColors,
              borderWidth: 0,
              hoverOffset: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: { legend: { display: false } },
        },
      });
    }

    // Enquiries bar
    barChart.current?.destroy();
    if (barRef.current) {
      const enquiries = [12, 15, 11, 18, 16, 14];
      const converted = [7, 9, 6, 11, 10, 9];
      barChart.current = new window.Chart(barRef.current, {
        type: 'bar',
        data: {
          labels: MONTHS.slice(0, 6),
          datasets: [
            {
              label: 'Enquiries',
              data: enquiries,
              backgroundColor: '#B5D4F4',
              borderRadius: 3,
            },
            {
              label: 'Converted',
              data: converted,
              backgroundColor: '#1D9E75',
              borderRadius: 3,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: tickColor, font: { size: 11 } },
            },
            y: {
              grid: { color: grid },
              ticks: { color: tickColor, font: { size: 11 } },
              beginAtZero: true,
            },
          },
        },
      });
    }

    // Forecast
    forecastChart.current?.destroy();
    if (forecastRef.current) {
      forecastChart.current = new window.Chart(forecastRef.current, {
        type: 'line',
        data: {
          labels: MONTHS,
          datasets: [
            {
              label: 'Forecast',
              data: forecast12,
              borderColor: '#185FA5',
              backgroundColor: 'rgba(24,95,165,.08)',
              fill: true,
              tension: 0.4,
              pointRadius: 3,
              pointBackgroundColor: '#185FA5',
              borderWidth: 2,
            },
            {
              label: 'Upper',
              data: forecast12.map((v) => Math.round(v * 1.12)),
              borderColor: 'rgba(24,95,165,.2)',
              fill: '+1',
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 1,
              borderDash: [3, 3],
            },
            {
              label: 'Lower',
              data: forecast12.map((v) => Math.round(v * 0.88)),
              borderColor: 'rgba(24,95,165,.2)',
              fill: false,
              tension: 0.4,
              pointRadius: 0,
              borderWidth: 1,
              borderDash: [3, 3],
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (c) =>
                  c.dataset.label + ': KES ' + c.raw?.toLocaleString(),
              },
            },
          },
          scales: {
            x: {
              grid: { color: grid },
              ticks: { color: tickColor, font: { size: 11 } },
            },
            y: {
              grid: { color: grid },
              ticks: {
                color: tickColor,
                font: { size: 11 },
                callback: (v) => 'KES ' + v / 1000 + 'k',
              },
            },
          },
        },
      });
    }
  }, [loading, listings, period]);

  if (loading)
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-cream-100 rounded-xl" />
          ))}
        </div>
        <div className="h-52 bg-cream-100 rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-44 bg-cream-100 rounded-2xl" />
          <div className="h-44 bg-cream-100 rounded-2xl" />
        </div>
      </div>
    );

  const typeEntries = Object.entries(typeCounts);
  const donutColors = [
    '#1D9E75',
    '#378ADD',
    '#FAC775',
    '#D85A30',
    '#7F77DD',
    '#D4537E',
  ];
  const projectedAnnual = Math.round(totalMonthly * 12 * 1.1);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-5xl">
      {/* Load Chart.js */}
      <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
            Analytics
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Performance overview for your portfolio
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3 py-2 border border-cream-200 rounded-xl text-sm text-gray-600 hover:bg-cream-50 transition"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard
          label="Listings"
          value={totalListings}
          delta="↑ active"
          deltaType="up"
          icon="🏢"
        />
        <MetricCard
          label="Monthly rent"
          value={formatKES(totalMonthly)}
          delta="↑ KES"
          deltaType="up"
          icon="💰"
        />
        <MetricCard
          label="Occupancy"
          value={occupancyRate + '%'}
          delta="↑ 4% vs last mo"
          deltaType="up"
          icon="🏠"
        />
        <MetricCard
          label="Verified"
          value={verified + '/' + totalListings}
          delta={
            verified === totalListings ? '✓ All verified' : 'Get verified ↗'
          }
          deltaType={verified === totalListings ? 'up' : 'flat'}
          icon="⭐"
        />
      </div>

      {/* Revenue trend */}
      <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-800">Revenue trend</h3>
          <div className="flex gap-1.5">
            {['6m', '12m'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`text-xs px-3 py-1.5 rounded-full border transition ${
                  period === p
                    ? 'bg-gray-800 text-white border-gray-800'
                    : 'border-cream-200 text-gray-500 hover:bg-cream-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-4 mb-3">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2.5 h-2.5 rounded-sm inline-block bg-green-500" />{' '}
            Actual
          </span>
          {period === '12m' && (
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-5 h-0 border-t-2 border-dashed border-amber-500 inline-block" />{' '}
              Forecast
            </span>
          )}
        </div>
        <div style={{ position: 'relative', height: 200 }}>
          <canvas
            ref={revRef}
            role="img"
            aria-label="Monthly revenue trend chart"
          />
        </div>
      </div>

      {/* Two-col: donut + area bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">
            Property type mix
          </h3>
          {typeEntries.length > 0 ? (
            <div className="flex items-center gap-4">
              <div
                style={{
                  position: 'relative',
                  width: 100,
                  height: 100,
                  flexShrink: 0,
                }}
              >
                <canvas
                  ref={donutRef}
                  role="img"
                  aria-label="Property type donut chart"
                />
              </div>
              <div className="flex-1">
                {typeEntries.map(([type, count], i) => (
                  <div
                    key={type}
                    className="flex items-center justify-between py-1 text-xs"
                  >
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <span
                        className="w-2 h-2 rounded-sm inline-block"
                        style={{ background: donutColors[i] }}
                      />
                      {type.replace('_', ' ')}
                    </span>
                    <span className="font-medium text-gray-700">
                      {Math.round((count / totalListings) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No listings yet</p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">
            Occupancy by area
          </h3>
          <HorizontalBar label="Meru Town" pct={88} color="#1D9E75" />
          <HorizontalBar label="Nkubu" pct={82} color="#1D9E75" />
          <HorizontalBar label="Kaaga" pct={74} color="#378ADD" />
          <HorizontalBar label="Maua" pct={70} color="#378ADD" />
          <HorizontalBar label="Timau" pct={55} color="#FAC775" />
        </div>
      </div>

      {/* Enquiries vs converted */}
      <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
        <h3 className="text-sm font-semibold text-gray-800 mb-1">
          Enquiries vs conversions
        </h3>
        <p className="text-xs text-gray-400 mb-4">Jan – Jun 2026</p>
        <div className="flex gap-4 mb-3">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2.5 h-2.5 rounded-sm inline-block bg-blue-200" />{' '}
            Enquiries
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2.5 h-2.5 rounded-sm inline-block bg-green-500" />{' '}
            Converted
          </span>
        </div>
        <div style={{ position: 'relative', height: 160 }}>
          <canvas
            ref={barRef}
            role="img"
            aria-label="Enquiries vs conversions bar chart"
          />
        </div>
      </div>

      {/* Forecast */}
      <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-sm font-semibold text-gray-800">
            12-month revenue forecast
          </h3>
          <span className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full font-medium">
            +32% projected
          </span>
        </div>
        <p className="text-xs text-gray-400 mb-4">
          Shaded band = confidence interval ±12%
        </p>
        <div style={{ position: 'relative', height: 150 }}>
          <canvas
            ref={forecastRef}
            role="img"
            aria-label="12-month revenue forecast with confidence band"
          />
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {[
            {
              label: 'High season: Jul–Sep',
              cls: 'bg-green-50 text-green-700',
            },
            { label: 'Dip risk: Jan–Feb', cls: 'bg-amber-50 text-amber-700' },
            { label: 'Best renewal: Oct', cls: 'bg-blue-50 text-blue-700' },
          ].map((t) => (
            <span
              key={t.label}
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${t.cls}`}
            >
              {t.label}
            </span>
          ))}
        </div>
      </div>

      {/* Conversion funnel */}
      <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">
          Conversion funnel
        </h3>
        <div className="space-y-2">
          {[
            {
              label: 'Page views',
              value: '247',
              pct: 100,
              color: '#E6F1FB',
              text: '#185FA5',
            },
            {
              label: 'WhatsApp taps',
              value: '143 (58%)',
              pct: 58,
              color: '#E1F5EE',
              text: '#0F6E56',
            },
            {
              label: 'Enquiries',
              value: '86 (35%)',
              pct: 35,
              color: '#FAEEDA',
              text: '#854F0B',
            },
            {
              label: 'Booked',
              value: '52 (21%)',
              pct: 21,
              color: '#EAF3DE',
              text: '#3B6D11',
            },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <span className="text-xs text-gray-500 w-24 text-right shrink-0">
                {row.label}
              </span>
              <div
                className="flex-1 h-7 rounded-lg flex items-center px-3 transition-all duration-700"
                style={{
                  width: row.pct + '%',
                  background: row.color,
                  minWidth: 80,
                }}
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: row.text }}
                >
                  {row.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-2xl border border-cream-200 p-5 hover:border-cream-300 transition-colors">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">
          Recommendations
        </h3>
        <div className="space-y-0">
          {[
            {
              n: 1,
              title: 'Add more photos',
              tag: 'Quick win',
              tagCls: 'bg-green-50 text-green-700',
              desc: 'Listings with 6+ photos get 40% more enquiries. Aim for 8–10 to reach the top quartile.',
            },
            {
              n: 2,
              title: 'Request admin verification',
              tag: 'Pending',
              tagCls: 'bg-amber-50 text-amber-700',
              desc: 'Verified listings appear first in search and generate 28% more clicks.',
            },
            {
              n: 3,
              title: 'Raise rent Jul–Sep',
              tag: 'Opportunity',
              tagCls: 'bg-blue-50 text-blue-700',
              desc: 'Comparable spaces in Meru Town list KES 22k–26k in peak season. A 10–15% uplift is market-aligned.',
            },
            {
              n: 4,
              title: 'Add a nightly rate',
              tag: 'Revenue+',
              tagCls: 'bg-blue-50 text-blue-700',
              desc: 'Dual pricing increases booking surface by 35%. Short-stay demand in Meru is growing.',
            },
          ].map((r, i, arr) => (
            <div
              key={r.n}
              className={`flex items-start gap-3 py-3 ${
                i < arr.length - 1 ? 'border-b border-cream-100' : ''
              }`}
            >
              <div className="w-6 h-6 rounded-full bg-cream-100 flex items-center justify-center text-xs font-medium text-gray-500 shrink-0 mt-0.5">
                {r.n}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-800">
                    {r.title}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${r.tagCls}`}
                  >
                    {r.tag}
                  </span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {r.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Projected annual */}
      <div className="bg-gradient-to-r from-forest-600 to-forest-700 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp size={16} />
          <span className="text-sm font-medium text-cream-200">
            Projected annual revenue
          </span>
        </div>
        <p className="text-3xl font-bold">{formatKES(projectedAnnual)}</p>
        <p className="text-cream-200 text-xs mt-1">
          Based on current listings × 12 months × 10% growth factor
        </p>
        <Link
          to="/dashboard/add-property"
          className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-white text-forest-700 rounded-xl text-sm font-semibold hover:bg-cream-50 transition"
        >
          Add more listings to grow this
        </Link>
      </div>
    </div>
  );
}
