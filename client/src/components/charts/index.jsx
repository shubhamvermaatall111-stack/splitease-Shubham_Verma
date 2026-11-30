import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { categoryMeta, CURRENCIES } from '../../lib/constants.js';
import { formatMinor, formatMinorCompact, fromMinorUnits } from '../../lib/format.js';

const AXIS_STYLE = { fontSize: 11, fill: '#9b93bd', fontWeight: 600 };

// Axis ticks are shown in major units; convert back to minor units for formatting.
const toMinor = (majorValue, currency) => majorValue * 10 ** (CURRENCIES[currency]?.exponent ?? 2);

function ChartTooltip({ active, payload, currency, labelFormatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-brand-100 bg-white/95 px-3 py-2 text-xs shadow-card backdrop-blur">
      {labelFormatter?.(payload[0].payload) || (
        <p className="mb-0.5 font-semibold text-ink-700">{payload[0].payload.name || payload[0].name}</p>
      )}
      {payload.map((entry) => (
        <p key={entry.name} className="font-medium text-ink-600">
          {formatMinor(entry.value, currency)}
        </p>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Category donut                                                            */
/* -------------------------------------------------------------------------- */
export function CategoryDonut({ data = [], currency = 'INR' }) {
  const chartData = data.map((item) => {
    const meta = categoryMeta(item.category);
    return { name: meta.label, value: item.totalMinor, color: meta.color, category: item.category };
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={58}
          outerRadius={92}
          paddingAngle={3}
          stroke="none"
        >
          {chartData.map((entry) => (
            <Cell key={entry.category} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip currency={currency} />} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span className="text-xs font-medium text-ink-500">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Spend bar chart                                                           */
/* -------------------------------------------------------------------------- */
export function SpendBarChart({ data = [], currency = 'INR', color = '#8b5cf6', height = 260 }) {
  const chartData = data.map((d) => ({ name: d.name, value: fromMinorUnits(d.value, currency) }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#eeeaf9" />
        <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} interval={0} />
        <YAxis
          tick={AXIS_STYLE}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatMinorCompact(toMinor(v, currency), currency)}
        />
        <Tooltip
          cursor={{ fill: 'rgba(139, 92, 246, 0.06)' }}
          content={<ChartTooltip currency={currency} />}
        />
        <Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} maxBarSize={54} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Daily timeline area chart                                                 */
/* -------------------------------------------------------------------------- */
export function TimelineAreaChart({ data = [], currency = 'INR', height = 240 }) {
  const chartData = data.map((d) => ({
    name: d.date,
    value: fromMinorUnits(d.totalMinor, currency),
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="timelineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#eeeaf9" />
        <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
        <YAxis
          tick={AXIS_STYLE}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatMinorCompact(toMinor(v, currency), currency)}
        />
        <Tooltip content={<ChartTooltip currency={currency} />} />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#7c3aed"
          strokeWidth={2.5}
          fill="url(#timelineFill)"
          dot={{ r: 3, fill: '#7c3aed', strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Net balance bar chart (green = owed, red = owes)                          */
/* -------------------------------------------------------------------------- */
export function BalanceBarChart({ data = [], currency = 'INR', height = 260 }) {
  const chartData = data.map((d) => ({
    name: d.name,
    value: fromMinorUnits(d.netMinor, currency),
    fill: d.netMinor >= 0 ? '#10b981' : '#f43f5e',
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#eeeaf9" />
        <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} interval={0} />
        <YAxis
          tick={AXIS_STYLE}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatMinorCompact(toMinor(v, currency), currency)}
        />
        <Tooltip
          cursor={{ fill: 'rgba(139, 92, 246, 0.06)' }}
          content={<ChartTooltip currency={currency} />}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={54}>
          {chartData.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
