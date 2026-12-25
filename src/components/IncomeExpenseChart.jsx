import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import EmptyState from './EmptyState';

function CustomTooltip({ active, payload, label, currency }) {
  if (!active || !payload || !payload.length) return null;
  const fullLabel = payload[0]?.payload?.fullLabel || label;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-title">{fullLabel}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="tooltip-row">
          <span className="tooltip-dot-label">
            <span className="color-dot" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <strong className="tabular-nums">
            {formatCurrency(entry.value, currency)}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function IncomeExpenseChart({
  data = [],
  currency = 'INR',
  title = 'Income vs Expenses',
  subtitle = 'Monthly cash flow comparison',
  height = 290,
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
          icon={BarChart3}
          title="No monthly data yet"
          description="Record income and expenses to compare your cash flow over time."
        />
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={80}>
            <BarChart
              data={data}
              margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
              barGap={6}
            >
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
                cursor={{ fill: 'var(--bg-hover)', opacity: 0.6 }}
                content={<CustomTooltip currency={currency} />}
              />
              <Legend
                iconType="circle"
                iconSize={9}
                wrapperStyle={{ fontSize: 13, paddingTop: 10 }}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="expense"
                name="Expenses"
                fill="#ef4444"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
