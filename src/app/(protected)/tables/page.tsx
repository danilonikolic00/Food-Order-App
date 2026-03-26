'use client';
import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { RestaurantTable, Order } from '@/lib/types';
import TableCircle from '@/components/TableCircle';
import OrderPopup from '@/components/OrderPopup';

export default function TablesPage() {
  const supabase = createClient();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [orders, setOrders] = useState<Record<number, Order[]>>({});
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);

  const fetchTables = useCallback(async () => {
    const { data } = await supabase
      .from('restaurant_tables')
      .select('*')
      .order('table_number');
    if (data) setTables(data);
  }, [supabase]);

  const fetchOrders = useCallback(async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, menu_items(*)');
    if (data) {
      const grouped: Record<number, Order[]> = {};
      data.forEach((order: Order) => {
        if (!grouped[order.table_id]) grouped[order.table_id] = [];
        grouped[order.table_id].push(order);
      });
      setOrders(grouped);
    }
  }, [supabase]);

  useEffect(() => {
    fetchTables();
    fetchOrders();
  }, [fetchTables, fetchOrders]);

  function getOrderCount(tableId: number) {
    return (orders[tableId] || []).reduce((sum, o) => sum + o.quantity, 0);
  }

  function handleTableStatusChange(tableId: number, status: 'free' | 'occupied') {
    setTables(prev =>
      prev.map(t => t.id === tableId ? { ...t, status } : t)
    );
    if (selectedTable?.id === tableId) {
      setSelectedTable(prev => prev ? { ...prev, status } : prev);
    }
  }

  async function handlePopupClose() {
    setSelectedTable(null);
    await fetchTables();
    await fetchOrders();
  }

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl font-bold text-white mb-2">Restaurant Tables</h1>
      <p className="text-stone-400 text-sm mb-8">Click a table to manage orders</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
        {tables.map(table => (
          <TableCircle
            key={table.id}
            table={table}
            itemCount={getOrderCount(table.id)}
            onClick={() => setSelectedTable(table)}
          />
        ))}
      </div>

      {selectedTable && (
        <OrderPopup
          table={selectedTable}
          initialOrders={orders[selectedTable.id] || []}
          onClose={handlePopupClose}
          onTableStatusChange={handleTableStatusChange}
        />
      )}
    </div>
  );
}
