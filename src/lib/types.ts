export type Category = 'appetizer' | 'main_dish' | 'drink' | 'dessert';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
}

export interface RestaurantTable {
  id: number;
  table_number: number;
  status: 'free' | 'occupied';
}

export interface Order {
  id: string;
  table_id: number;
  menu_item_id: string;
  quantity: number;
  menu_items: MenuItem; // joined
}