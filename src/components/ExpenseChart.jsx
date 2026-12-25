import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import EmptyState from './EmptyState';

function CustomTooltip({ active, payload, currency }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span className="color-dot" style={{ backgroundColor: item.color }} />
        {item.name}
      </div>
      <div className="tooltip-row">
        <span>Amount</span>
        <strong className="tabular-nums">{formatCurrency(item.value, currency)}</strong>
      </div>
      <div className="tooltip-row">
        <span>Share</span>
        <strong className="tabular-nums">{item.percentage}%</strong>
      </div>
    </div>
  );
}

export default function ExpenseChart({
  data = [],
  currency = 'INR',
  title = 'Expenses by Category',
  subtitle = 'Distribution of your spending',
  showLegend = true,
  height = 240,
}) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={PieChartIcon}
          title="No expenses yet"
          description="Add expense transactions to visualize your spending breakdown by category."
        />
      ) : (
        <>
          <div style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={80}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="56%"
                  outerRadius="86%"
                  paddingAngle={2.5}
                  strokeWidth={0}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip currency={currency} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {showLegend && (
            <div className="pie-legend-list">
              {data.map((entry) => (
                <div key={entry.name} className="pie-legend-item">
                  <div className="pie-legend-left">
                    <span className="color-dot" style={{ backgroundColor: entry.color }} />
                    <span title={entry.name}>{entry.name}</span>
                  </div>
                  <span className="pie-legend-pct tabular-nums">{entry.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
