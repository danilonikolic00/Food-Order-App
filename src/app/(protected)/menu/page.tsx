import { createClient } from '@/lib/supabase/server';
import { MenuItem, Category } from '@/lib/types';

const CATEGORY_LABELS: Record<Category, string> = {
  appetizer: '🥗 Appetizers',
  main_dish: '🍽️ Main Dishes',
  drink: '🥤 Drinks',
  dessert: '🍰 Desserts',
};

const CATEGORY_ORDER: Category[] = ['appetizer', 'main_dish', 'drink', 'dessert'];

export default async function MenuPage() {
  const supabase = await createClient();
  const { data: items } = await supabase
    .from('menu_items')
    .select('*')
    .order('category');

  const grouped = (items || []).reduce((acc: Record<string, MenuItem[]>, item: MenuItem) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">Menu</h1>
      <p className="text-stone-400 text-sm mb-8">Full menu by category</p>

      <div className="space-y-10">
        {CATEGORY_ORDER.filter(cat => grouped[cat]?.length > 0).map(category => (
          <section key={category}>
            <h2 className="text-lg font-bold text-amber-400 mb-4 flex items-center gap-2">
              {CATEGORY_LABELS[category]}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {grouped[category].map((item: MenuItem) => (
                <div
                  key={item.id}
                  className="bg-stone-900 border border-stone-800 rounded-xl p-4 hover:border-stone-700 transition"
                >
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-white font-semibold text-sm">{item.name}</h3>
                    <span className="text-amber-400 font-bold text-sm whitespace-nowrap">
                      €{item.price.toFixed(2)}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-stone-400 text-xs mt-1.5 leading-relaxed">{item.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}