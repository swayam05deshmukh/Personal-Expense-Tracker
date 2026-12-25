import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import EmptyState from './EmptyState';

function CustomTooltip({ active, payload, label, currency, metricLabel }) {
  if (!active || !payload || !payload.length) return null;
  const fullLabel = payload[0]?.payload?.fullLabel || label;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-title">{fullLabel}</div>
      <div className="tooltip-row">
        <span className="tooltip-dot-label">
          <span className="color-dot" style={{ backgroundColor: payload[0].color }} />
          {metricLabel}
        </span>
        <strong className="tabular-nums">
          {formatCurrency(payload[0].value, currency)}
        </strong>
      </div>
    </div>
  );
}

export default function SavingsTrendChart({
  data = [],
  currency = 'INR',
  dataKey = 'expense',
  color = '#4f46e5',
  gradientId = 'trendGradient',
  metricLabel = 'Expenses',
  title = 'Monthly Spending Trend',
  subtitle = 'Track how your spending changes month by month',
  height = 270,
}) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="Not enough data"
          description="Add transactions across dates to see trend visualizations."
        />
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={80}>
            <AreaChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={64}
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickFormatter={(val) => formatCurrency(val, currency, { compact: true })}
              />
              <Tooltip
                content={
                  <CustomTooltip currency={currency} metricLabel={metricLabel} />
                }
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                name={metricLabel}
                stroke={color}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--bg-surface)' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
