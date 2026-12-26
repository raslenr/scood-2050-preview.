export type Product = {
  id: number;
  name: string;
  ar: string;
  price: number;
  category: string;
  img: string;
  available: boolean;
  description?: string | null;
};

const rawCatalogue: Omit<Product, "available">[] = [
  // Existing catalogue entries retained; exact overlaps use the printed SCOOD prices.
  { id: 1, name: "Express", ar: "إكسبراس", price: 2.5, category: "Coffee", img: "photo-1510707577719-ae7c14805e3a" },
  { id: 2, name: "Direct", ar: "ديريكت", price: 3.0, category: "Coffee", img: "photo-1509042239860-f550ce710b93" },
  { id: 3, name: "Cappuccino", ar: "كابوتشينو", price: 2.7, category: "Coffee", img: "photo-1572442388796-11668a67e53d" },
  { id: 4, name: "Café Crème", ar: "كافي كريم", price: 4.5, category: "Coffee", img: "photo-1461023058943-07fcbe16d735" },
  { id: 5, name: "Latte", ar: "لاتيه", price: 6, category: "Coffee", img: "photo-1541167760496-1628856ab772" },
  { id: 6, name: "Flat White", ar: "فلات وايت", price: 5.5, category: "Coffee", img: "photo-1511920170033-f8396924c348" },
  { id: 7, name: "Iced Latte", ar: "لاتيه بارد", price: 7, category: "Cold", img: "photo-1517701604599-bb29b565090c" },
  { id: 8, name: "Frappé", ar: "فرابي", price: 7.5, category: "Cold", img: "photo-1461023058943-07fcbe16d735" },
  { id: 9, name: "Thé aux amandes", ar: "تي باللوز", price: 4, category: "Tea", img: "photo-1544787219-7f47ccb76574" },
  { id: 10, name: "Citronnade", ar: "ليموناضة", price: 4.5, category: "Juices", img: "photo-1513558161293-cdaf765edfd4" },
  { id: 11, name: "Crêpe Chocolat", ar: "كريب بالشوكولاتة", price: 9, category: "Desserts", img: "photo-1519676867240-f03562e64548" },
  { id: 12, name: "Waffles", ar: "وافل", price: 10, category: "Desserts", img: "photo-1562376552-0d160a2f238d" },
  { id: 13, name: "Croissant", ar: "كرواسون", price: 3.5, category: "Breakfast", img: "photo-1555507036-ab1f4038808a" },
  { id: 14, name: "Cheesecake", ar: "تشيز كيك", price: 8, category: "Desserts", img: "photo-1533134242443-d4fd215305ad" },

  // Café du jour / boissons
  { id: 15, name: "Américain", ar: "أمريكان", price: 2.7, category: "Coffee", img: "photo-1495474472287-4d71bcdd2085" },
  { id: 16, name: "Eau 0.5L", ar: "ماء 0.5 لتر", price: 1.3, category: "Drinks", img: "photo-1564419320461-6870880221ad" },
  { id: 17, name: "Eau 1L", ar: "ماء 1 لتر", price: 2.0, category: "Drinks", img: "photo-1564419320461-6870880221ad" },
  { id: 18, name: "Soda", ar: "مشروب غازي", price: 3.5, category: "Drinks", img: "photo-1543255006-d6395b6f1171" },
  { id: 19, name: "Chocolat chaud — Classique", ar: "شوكولاتة سخونة كلاسيك", price: 5.5, category: "Hot drinks", img: "photo-1542990253-0b8be6a7c7b5" },
  { id: 20, name: "Chocolat chaud — Viennois", ar: "شوكولاتة سخونة فيينواز", price: 7.0, category: "Hot drinks", img: "photo-1542990253-0b8be6a7c7b5" },

  // Misto
  { id: 21, name: "Misto Caramel", ar: "ميستو كراميل", price: 6.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },
  { id: 22, name: "Misto Vanille", ar: "ميستو فانيليا", price: 6.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },
  { id: 23, name: "Misto Noisette", ar: "ميستو نوازيط", price: 6.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },
  { id: 24, name: "Misto Cookies", ar: "ميستو كوكيز", price: 6.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },
  { id: 25, name: "Misto Toffee Nut", ar: "ميستو توفي نات", price: 6.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },
  { id: 26, name: "Misto Oreo", ar: "ميستو أوريو", price: 7.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },
  { id: 27, name: "Misto Caramel beurre salé", ar: "ميستو كراميل مملح", price: 7.0, category: "Misto", img: "photo-1570968915860-54d5c301fa9f" },

  // Café glacé
  { id: 28, name: "Café glacé Caramel", ar: "قهوة مثلجة كراميل", price: 6.5, category: "Café glacé", img: "photo-1517701604599-bb29b565090c" },
  { id: 29, name: "Café glacé Vanille", ar: "قهوة مثلجة فانيليا", price: 6.5, category: "Café glacé", img: "photo-1517701604599-bb29b565090c" },
  { id: 30, name: "Café glacé Noisette", ar: "قهوة مثلجة نوازيط", price: 6.5, category: "Café glacé", img: "photo-1517701604599-bb29b565090c" },
  { id: 31, name: "Café glacé Cookies", ar: "قهوة مثلجة كوكيز", price: 6.5, category: "Café glacé", img: "photo-1517701604599-bb29b565090c" },
  { id: 32, name: "Café glacé Toffee Nut", ar: "قهوة مثلجة توفي نات", price: 6.5, category: "Café glacé", img: "photo-1517701604599-bb29b565090c" },

  // Frappuccino
  { id: 33, name: "Frappuccino Caramel", ar: "فرابتشينو كراميل", price: 7.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },
  { id: 34, name: "Frappuccino Vanille", ar: "فرابتشينو فانيليا", price: 7.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },
  { id: 35, name: "Frappuccino Noisette", ar: "فرابتشينو نوازيط", price: 7.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },
  { id: 36, name: "Frappuccino Cookies", ar: "فرابتشينو كوكيز", price: 7.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },
  { id: 37, name: "Frappuccino Toffee Nut", ar: "فرابتشينو توفي نات", price: 7.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },
  { id: 38, name: "Frappuccino Oreo", ar: "فرابتشينو أوريو", price: 8.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },
  { id: 39, name: "Frappuccino Caramel beurre salé", ar: "فرابتشينو كراميل مملح", price: 8.5, category: "Frappuccino", img: "photo-1461023058943-07fcbe16d735" },

  // Dalgona
  { id: 40, name: "Dalgona Nutella", ar: "دالغونا نوتيلا", price: 9.0, category: "Dalgona", img: "photo-1517701604599-bb29b565090c" },
  { id: 41, name: "Dalgona Oreo", ar: "دالغونا أوريو", price: 9.0, category: "Dalgona", img: "photo-1517701604599-bb29b565090c" },
  { id: 42, name: "Dalgona Pistache", ar: "دالغونا فستق", price: 9.0, category: "Dalgona", img: "photo-1517701604599-bb29b565090c" },
  { id: 43, name: "Dalgona Caramel beurre salé", ar: "دالغونا كراميل مملح", price: 9.0, category: "Dalgona", img: "photo-1517701604599-bb29b565090c" },

  // Smoothies, juices and mojitos
  { id: 44, name: "Smoothie Fruits rouges", ar: "سموذي فواكه حمراء", price: 8.0, category: "Smoothies", img: "photo-1505252585461-04db1eb84625" },
  { id: 45, name: "Smoothie Pinacolada", ar: "سموذي بيناكولادا", price: 8.0, category: "Smoothies", img: "photo-1505252585461-04db1eb84625" },
  { id: 46, name: "Smoothie Épinard kiwi", ar: "سموذي سبناخ وكيوي", price: 8.0, category: "Smoothies", img: "photo-1505252585461-04db1eb84625" },
  { id: 47, name: "Jus d'orange", ar: "عصير قارص", price: 5.0, category: "Juices", img: "photo-1613478223719-2ab802602423" },
  { id: 48, name: "Mojito Virgin", ar: "موهيتو فيرجن", price: 6.0, category: "Mojito", img: "photo-1513558161293-cdaf765edfd4" },
  { id: 49, name: "Mojito Blue", ar: "موهيتو بلو", price: 7.5, category: "Mojito", img: "photo-1513558161293-cdaf765edfd4" },
  { id: 50, name: "Mojito Red", ar: "موهيتو راد", price: 7.5, category: "Mojito", img: "photo-1513558161293-cdaf765edfd4" },
  { id: 51, name: "Mojito Yellow", ar: "موهيتو يلو", price: 7.5, category: "Mojito", img: "photo-1513558161293-cdaf765edfd4" },

  // Sweet — the printed menu groups these under crêpe, waffle or pancake.
  { id: 52, name: "Nutella (Crêpe / Gaufre / Pancake)", ar: "نوتيلا (كريب / وافل / بانكيك)", price: 9.5, category: "Sweet", img: "photo-1562376552-0d160a2f238d" },
  { id: 53, name: "Oreo (Crêpe / Gaufre / Pancake)", ar: "أوريو (كريب / وافل / بانكيك)", price: 10.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },
  { id: 54, name: "Spéculoos (Crêpe / Gaufre / Pancake)", ar: "سبكولوس (كريب / وافل / بانكيك)", price: 10.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },
  { id: 55, name: "Pistache (Crêpe / Gaufre / Pancake)", ar: "فستق (كريب / وافل / بانكيك)", price: 10.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },
  { id: 56, name: "Nutella fruits secs", ar: "نوتيلا وفواكه جافة", price: 13.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },
  { id: 57, name: "Nutella Spéculoos", ar: "نوتيلا وسبكولوس", price: 13.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },
  { id: 58, name: "Nutella Pistache", ar: "نوتيلا وفستق", price: 13.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },
  { id: 59, name: "Overdose", ar: "أوفر دوز", price: 20.0, category: "Sweet", img: "photo-1519676867240-f03562e64548" },

  // Savory crêpes and omelettes
  { id: 60, name: "Crêpe Thon fromage", ar: "كريب تن وجبن", price: 9.5, category: "Savory", img: "photo-1565299624946-b28f40a0ae38" },
  { id: 61, name: "Crêpe Jambon fumé fromage", ar: "كريب جامبون مدخن وجبن", price: 9.5, category: "Savory", img: "photo-1565299624946-b28f40a0ae38" },
  { id: 62, name: "Crêpe Arabica (thon, œuf et Hrous)", ar: "كريب أرابيكا (تن وبيض وهروس)", price: 10.5, category: "Savory", img: "photo-1565299624946-b28f40a0ae38" },
  { id: 63, name: "Omelette Thon fromage", ar: "أوملات تن وجبن", price: 10.5, category: "Savory", img: "photo-1525351484163-7529414344d8" },
  { id: 64, name: "Omelette Jambon fumé fromage", ar: "أوملات جامبون مدخن وجبن", price: 10.5, category: "Savory", img: "photo-1525351484163-7529414344d8" },
  { id: 65, name: "Omelette Poulet Champignon", ar: "أوملات دجاج وفطر", price: 12.0, category: "Savory", img: "photo-1525351484163-7529414344d8" }
];;

export const MENU_CATEGORIES = [
  "Coffee", "Hot drinks", "Cold", "Misto", "Café glacé", "Frappuccino",
  "Dalgona", "Tea", "Smoothies", "Juices", "Mojito", "Drinks", "Sweet", "Savory"
] as const;

export const DEFAULT_PRODUCTS: Product[] = rawCatalogue.map(product => ({
  ...product,
  available: true
}));

export const PRODUCT_STORAGE_KEY = "scood_shared_products";

export function readSharedProducts(): Product[] {
  try {
    const stored = localStorage.getItem(PRODUCT_STORAGE_KEY);
    if (!stored) return DEFAULT_PRODUCTS;
    const parsed = JSON.parse(stored) as Product[];
    if (!Array.isArray(parsed)) return DEFAULT_PRODUCTS;
    return parsed.filter(p =>
      p && Number.isFinite(Number(p.id)) &&
      typeof p.name === "string" &&
      typeof p.category === "string" &&
      Number.isFinite(Number(p.price))
    ).map(p => ({
      ...p,
      id: Number(p.id),
      price: Number(p.price),
      ar: p.ar || p.name,
      img: p.img || "photo-1509042239860-f550ce710b93",
      available: p.available !== false
    }));
  } catch {
    return DEFAULT_PRODUCTS;
  }
}
