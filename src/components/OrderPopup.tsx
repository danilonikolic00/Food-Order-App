'use client';
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Order, MenuItem, RestaurantTable } from '@/lib/types';

interface Props {
  table: RestaurantTable;
  initialOrders: Order[];
  onClose: () => void;
  onTableStatusChange: (tableId: number, status: 'free' | 'occupied') => void;
}

export default function OrderPopup({ table, initialOrders, onClose, onTableStatusChange }: Props) {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from('menu_items').select('*').order('category').then(({ data }) => {
      if (data) setMenuItems(data);
    });
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = menuItems.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const total = orders.reduce((sum, o) => sum + o.menu_items.price * o.quantity, 0);

  async function addOrder() {
    if (!selectedItem || quantity < 1) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('orders')
      .insert({ table_id: table.id, menu_item_id: selectedItem.id, quantity })
      .select('*, menu_items(*)')
      .single();

    if (!error && data) {
      const newOrders = [...orders, data];
      setOrders(newOrders);

      if (table.status === 'free') {
        await supabase.from('restaurant_tables').update({ status: 'occupied' }).eq('id', table.id);
        onTableStatusChange(table.id, 'occupied');
      }
    }

    setSelectedItem(null);
    setSearch('');
    setQuantity(1);
    setLoading(false);
  }

  async function deleteOrder(orderId: string) {
    await supabase.from('orders').delete().eq('id', orderId);
    const newOrders = orders.filter(o => o.id !== orderId);
    setOrders(newOrders);

    if (newOrders.length === 0) {
      await supabase.from('restaurant_tables').update({ status: 'free' }).eq('id', table.id);
      onTableStatusChange(table.id, 'free');
    }
  }

  async function payAndClear() {
    await supabase.from('orders').delete().eq('table_id', table.id);
    await supabase.from('restaurant_tables').update({ status: 'free' }).eq('id', table.id);
    onTableStatusChange(table.id, 'free');
    onClose();
  }

  async function freeTable() {
    await supabase.from('orders').delete().eq('table_id', table.id);
    await supabase.from('restaurant_tables').update({ status: 'free' }).eq('id', table.id);
    onTableStatusChange(table.id, 'free');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-stone-900 border border-stone-700 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-800">
          <div>
            <h2 className="text-xl font-bold text-white">Table {table.table_number}</h2>
            <span className={`text-xs font-medium ${table.status === 'free' ? 'text-emerald-400' : 'text-red-400'}`}>
              {table.status === 'free' ? '● Free' : '● Occupied'}
            </span>
          </div>
          <button onClick={onClose} className="text-stone-500 hover:text-white transition text-2xl leading-none">×</button>
        </div>

        {/* Orders list */}
        <div className="overflow-y-auto flex-1 p-5 space-y-2">
          {orders.length === 0 ? (
            <p className="text-stone-500 text-sm text-center py-6">No orders yet. Add items below.</p>
          ) : (
            orders.map(order => (
              <div key={order.id} className="flex items-center gap-3 bg-stone-800 rounded-xl px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{order.menu_items.name}</p>
                  <p className="text-stone-400 text-xs">x{order.quantity}</p>
                </div>
                <span className="text-amber-400 font-semibold text-sm whitespace-nowrap">
                  €{(order.menu_items.price * order.quantity).toFixed(2)}
                </span>
                <button
                  onClick={() => deleteOrder(order.id)}
                  className="text-stone-500 hover:text-red-400 transition text-lg leading-none ml-1"
                  title="Remove"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        {/* Total */}
        {orders.length > 0 && (
          <div className="px-5 py-3 border-t border-stone-800 flex justify-between items-center">
            <span className="text-stone-400 text-sm font-medium">Total</span>
            <span className="text-white font-bold text-lg">€{total.toFixed(2)}</span>
          </div>
        )}

        {/* Add order */}
        <div className="p-5 border-t border-stone-800 space-y-3">
          <p className="text-stone-300 text-sm font-semibold">Add Item</p>
          <div className="flex gap-2">
            <div className="relative flex-1" ref={dropdownRef}>
              <input
                type="text"
                value={selectedItem ? selectedItem.name : search}
                onChange={e => { setSearch(e.target.value); setSelectedItem(null); setShowDropdown(true); }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search menu..."
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
              {showDropdown && filtered.length > 0 && !selectedItem && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-stone-800 border border-stone-700 rounded-xl shadow-xl z-10 max-h-48 overflow-y-auto">
                  {filtered.map(item => (
                    <button
                      key={item.id}
                      onClick={() => { setSelectedItem(item); setSearch(''); setShowDropdown(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-stone-700 transition text-sm"
                    >
                      <span className="text-white">{item.name}</span>
                      <span className="text-amber-400 ml-2">€{item.price.toFixed(2)}</span>
                      <span className="text-stone-500 ml-2 text-xs capitalize">{item.category.replace('_', ' ')}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
              className="w-16 bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              onClick={addOrder}
              disabled={!selectedItem || loading}
              className="bg-amber-500 hover:bg-amber-400 disabled:bg-stone-700 disabled:text-stone-500 text-stone-950 font-bold px-4 py-2.5 rounded-xl text-sm transition-all"
            >
              Add
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="p-5 pt-0 flex gap-2">
          <button
            onClick={freeTable}
            className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm font-medium py-2.5 rounded-xl transition border border-stone-700"
          >
            Free Table
          </button>
          <button
            onClick={payAndClear}
            disabled={orders.length === 0}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-700 disabled:text-stone-500 text-white text-sm font-bold py-2.5 rounded-xl transition"
          >
            Pay & Close
          </button>
        </div>
      </div>
    </div>
  );
}
