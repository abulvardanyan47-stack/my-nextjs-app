import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SalesChart({ data }) {
  return (
    <div className="chart-container" style={{
      width: '100%',
      height: 350,
      background: 'transparent', // Քանի որ chart-area-ն արդեն ունի ֆոն
      padding: '10px'
    }}>
      <h4 style={{
        marginBottom: '20px',
        color: '#1e293b',
        fontSize: '1.1rem',
        fontWeight: '600',
        fontFamily: 'inherit'
      }}>
        Վաճառքների դինամիկան
      </h4>

      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            dy={10}
            // Եթե ամսաթիվը երկար է, կարող ենք ֆորմատավորել
            tickFormatter={(str) => str.split('-').slice(1).join('/')}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
          />

          <Tooltip
            contentStyle={{
              borderRadius: '10px',
              border: 'none',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
              padding: '10px'
            }}
            itemStyle={{ color: '#3b82f6', fontWeight: '600' }}
          />

          <Area
            type="monotone"
            dataKey="total_revenue"
            stroke="#3b82f6"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorRevenue)"
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
