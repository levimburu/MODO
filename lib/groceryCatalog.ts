// SAMPLE catalogue shared by the supermarket template. These are generic items with
// example prices so the layout can be judged. They are not any store's real range or prices.
// The customer always pays the price on the shop receipt. Real catalogues replace this later.
export type GroceryArtKey =
  | 'dairy' | 'pantry' | 'produce' | 'bakery' | 'drinks' | 'meat' | 'snacks' | 'breakfast' | 'home' | 'care' | 'baby';

export interface GroceryProduct {
  id: string;
  name: string;
  price: number; // sample price, KES
}

export interface GroceryCategory {
  id: string;
  name: string;
  art: GroceryArtKey;
  products: GroceryProduct[];
}

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  { id: 'dairy', name: 'Dairy, Milk & Eggs', art: 'dairy', products: [
    { id: 'd1', name: 'Fresh milk, 500 ml', price: 65 },
    { id: 'd2', name: 'Fresh milk, 1 litre', price: 120 },
    { id: 'd3', name: 'Eggs, tray of 30', price: 480 },
    { id: 'd4', name: 'Yoghurt, 500 ml', price: 130 },
    { id: 'd5', name: 'Butter, 250 g', price: 320 },
  ] },
  { id: 'pantry', name: 'Pantry', art: 'pantry', products: [
    { id: 'p1', name: 'Sugar, 1 kg', price: 160 },
    { id: 'p2', name: 'Rice, 2 kg', price: 380 },
    { id: 'p3', name: 'Maize flour, 2 kg', price: 190 },
    { id: 'p4', name: 'Cooking oil, 1 litre', price: 330 },
    { id: 'p5', name: 'Salt, 1 kg', price: 50 },
    { id: 'p6', name: 'Wheat flour, 2 kg', price: 200 },
  ] },
  { id: 'produce', name: 'Fruit & Vegetables', art: 'produce', products: [
    { id: 'f1', name: 'Tomatoes, 1 kg', price: 120 },
    { id: 'f2', name: 'Onions, 1 kg', price: 110 },
    { id: 'f3', name: 'Kale (sukuma wiki), bunch', price: 30 },
    { id: 'f4', name: 'Bananas, bunch', price: 150 },
    { id: 'f5', name: 'Potatoes, 1 kg', price: 90 },
  ] },
  { id: 'bakery', name: 'Bread & Bakery', art: 'bakery', products: [
    { id: 'b1', name: 'Bread, sliced white', price: 70 },
    { id: 'b2', name: 'Bread, sliced brown', price: 80 },
    { id: 'b3', name: 'Buns, pack of 6', price: 120 },
    { id: 'b4', name: 'Chapati, pack of 5', price: 100 },
  ] },
  { id: 'drinks', name: 'Water, Drinks & Juices', art: 'drinks', products: [
    { id: 'w1', name: 'Drinking water, 1.5 litres', price: 70 },
    { id: 'w2', name: 'Soda, 2 litres', price: 150 },
    { id: 'w3', name: 'Fruit juice, 1 litre', price: 180 },
    { id: 'w4', name: 'Tea leaves, 250 g', price: 130 },
  ] },
  { id: 'meat', name: 'Meat & Fish', art: 'meat', products: [
    { id: 'm1', name: 'Beef, 1 kg', price: 700 },
    { id: 'm2', name: 'Chicken, whole', price: 650 },
    { id: 'm3', name: 'Tilapia, 1 fish', price: 300 },
    { id: 'm4', name: 'Sausages, pack', price: 400 },
  ] },
  { id: 'snacks', name: 'Salty & Sweet Snacks', art: 'snacks', products: [
    { id: 's1', name: 'Biscuits, pack', price: 50 },
    { id: 's2', name: 'Crisps, large', price: 60 },
    { id: 's3', name: 'Peanuts, 200 g', price: 100 },
    { id: 's4', name: 'Chocolate bar', price: 100 },
  ] },
  { id: 'breakfast', name: 'Breakfast & Spreads', art: 'breakfast', products: [
    { id: 'k1', name: 'Cereal, 500 g', price: 450 },
    { id: 'k2', name: 'Jam, 400 g', price: 250 },
    { id: 'k3', name: 'Peanut butter, 400 g', price: 380 },
    { id: 'k4', name: 'Tea bags, pack of 100', price: 220 },
  ] },
  { id: 'home', name: 'Home Care Products', art: 'home', products: [
    { id: 'h1', name: 'Dish soap, 750 ml', price: 190 },
    { id: 'h2', name: 'Laundry powder, 1 kg', price: 280 },
    { id: 'h3', name: 'Toilet paper, 10 rolls', price: 400 },
    { id: 'h4', name: 'Bleach, 750 ml', price: 160 },
  ] },
  { id: 'care', name: 'Personal Care', art: 'care', products: [
    { id: 'c1', name: 'Bar soap', price: 150 },
    { id: 'c2', name: 'Toothpaste, 150 ml', price: 180 },
    { id: 'c3', name: 'Body lotion, 400 ml', price: 330 },
    { id: 'c4', name: 'Deodorant, roll-on', price: 250 },
  ] },
  { id: 'baby', name: 'Baby', art: 'baby', products: [
    { id: 'y1', name: 'Diapers, pack', price: 1200 },
    { id: 'y2', name: 'Baby wipes, pack', price: 250 },
  ] },
];
