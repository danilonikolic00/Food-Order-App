import { RestaurantTable } from '@/lib/types';

interface Props {
  table: RestaurantTable;
  itemCount: number;
  onClick: () => void;
}

export default function TableCircle({ table, itemCount, onClick }: Props) {
  const isFree = table.status === 'free';

  return (
    <div className="flex flex-col items-center gap-3 cursor-pointer group" onClick={onClick}>
      <svg
        viewBox="0 0 120 120"
        className="w-28 h-28 md:w-36 md:h-36 transition-transform duration-200 group-hover:scale-105 drop-shadow-lg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="60" cy="60" r="52"
          fill={isFree ? '#D1FAE5' : '#FEE2E2'}
          stroke={isFree ? '#10B981' : '#EF4444'}
          strokeWidth="4"
        />
        {/* Chair indicators */}
        {[0, 90, 180, 270].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 60 + 48 * Math.sin(rad);
          const cy = 60 - 48 * Math.cos(rad);
          return (
            <circle
              key={i} cx={cx} cy={cy} r="7"
              fill={isFree ? '#6EE7B7' : '#FCA5A5'}
              stroke={isFree ? '#10B981' : '#EF4444'}
              strokeWidth="2"
            />
          );
        })}
        <text
          x="60" y="55"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={isFree ? '#065F46' : '#991B1B'}
          fontFamily="sans-serif"
        >
          Table
        </text>
        <text
          x="60" y="72"
          textAnchor="middle"
          fontSize="22"
          fontWeight="800"
          fill={isFree ? '#065F46' : '#991B1B'}
          fontFamily="sans-serif"
        >
          {table.table_number}
        </text>
      </svg>

      {/* Status badge */}
      <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${
        isFree
          ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
          : 'bg-red-950 text-red-400 border-red-800'
      }`}>
        {isFree ? 'Free' : 'Occupied'}
      </span>

      {/* Item count badge */}
      {itemCount > 0 && (
        <span className="text-xs font-medium text-stone-400 bg-stone-800 border border-stone-700 px-3 py-1 rounded-full">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      )}
    </div>
  );
}