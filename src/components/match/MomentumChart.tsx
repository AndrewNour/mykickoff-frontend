import React from 'react';
import { useTranslation } from 'react-i18next';
import { Activity } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';

interface MomentumChartProps {
  momentum: { minute: number; value: number }[];
  homeName: string;
  awayName: string;
}

export const MomentumChart: React.FC<MomentumChartProps> = ({ momentum, homeName, awayName }) => {
  const { t } = useTranslation();

  if (!momentum?.length) return null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <Activity className="w-4 h-4 text-live" />
          {t('match.momentum')}
        </h3>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary" />
            {homeName}
          </span>
          <span className="inline-flex items-center gap-1.5 text-live">
            <span className="w-2.5 h-2.5 rounded-sm bg-live" />
            {awayName}
          </span>
        </div>
      </div>

      <div className="h-52 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={momentum} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <XAxis dataKey="minute" tickFormatter={(v) => `${v}'`} tick={{ fontSize: 10, fill: '#94a3b8' }} />
            <YAxis domain={[-80, 80]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
            <ReferenceLine y={0} stroke="#475569" strokeWidth={1.2} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0b0e14',
                border: '1px solid #263042',
                borderRadius: 12,
                fontSize: 12,
                color: '#f1f5f9',
              }}
              formatter={(value: any) => [
                Number(value) >= 0 ? `${homeName} (+${value})` : `${awayName} (${Math.abs(Number(value))})`,
                'Pressure',
              ]}
              labelFormatter={(m) => `Minute ${m}'`}
            />
            <Bar dataKey="value" radius={[3, 3, 3, 3]}>
              {momentum.map((entry, index) => (
                <Cell key={index} fill={entry.value >= 0 ? '#3b82f6' : '#84cc16'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
