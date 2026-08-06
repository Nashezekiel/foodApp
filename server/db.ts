import fs from "fs";
import os from "os";
import path from "path";
import { Meal, Order, Rider, RiderLocation, AdminNotification } from "../shared/api";
import { isSupabaseConfigured, supabase } from "./supabase";

const DB_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "zeplynk-db.json")
  : path.join(process.cwd(), "server", "db.json");

interface DatabaseSchema {
  meals: Meal[];
  orders: Order[];
  riders: Rider[];
  riderLocations: Record<string, RiderLocation>;
}

const DEFAULT_MEALS: Meal[] = [
  // 1. Swallow Section
  {
    id: 101,
    name: "Semo",
    category: "Swallow",
    price: 500,
    rating: 4.8,
    reviews: 110,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Fluffy and smooth Semolina swallow, perfectly steamed.",
  },
  {
    id: 102,
    name: "Amala",
    category: "Swallow",
    price: 500,
    rating: 4.9,
    reviews: 165,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Traditional dark yam flour swallow, smooth and delicious.",
  },
  {
    id: 103,
    name: "Pounded Yam",
    category: "Swallow",
    price: 700,
    rating: 4.9,
    reviews: 215,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Fluffy, premium pounded yam, smooth and dense.",
  },
  {
    id: 104,
    name: "Eba (Yellow Garri)",
    category: "Swallow",
    price: 400,
    rating: 4.6,
    reviews: 95,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Made from premium pan-fried cassava flakes (Garri).",
  },
  {
    id: 105,
    name: "Fufu",
    category: "Swallow",
    price: 400,
    rating: 4.5,
    reviews: 87,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Soft and sticky fermented cassava swallow.",
  },
  // 2. Soups Section
  {
    id: 201,
    name: "Egusi Soup",
    category: "Soups",
    price: 1200,
    rating: 4.9,
    reviews: 240,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    stockStatus: "in_stock",
    description: "Rich melon seed soup cooked with spinach, palm oil, and locust beans.",
  },
  {
    id: 202,
    name: "Okra Soup",
    category: "Soups",
    price: 1000,
    rating: 4.7,
    reviews: 130,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    stockStatus: "in_stock",
    description: "Fresh slimy okra soup cooked with local herbs and rich stock.",
  },
  {
    id: 203,
    name: "Ewedu Soup",
    category: "Soups",
    price: 900,
    rating: 4.8,
    reviews: 175,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    stockStatus: "in_stock",
    description: "Traditional blended jute leaves soup, perfect with Gbegiri.",
  },
  {
    id: 204,
    name: "Efo Riro (Vegetable Soup)",
    category: "Soups",
    price: 1300,
    rating: 4.9,
    reviews: 185,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 3,
    available: true,
    stockStatus: "in_stock",
    description: "Rich Yoruba spinach vegetable soup prepared with local spices.",
  },
  {
    id: 205,
    name: "Bitterleaf Soup",
    category: "Soups",
    price: 1200,
    rating: 4.6,
    reviews: 90,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    stockStatus: "in_stock",
    description: "Traditional Igbo cocoyam and washed bitterleaf soup.",
  },
  // 3. Proteins Section
  {
    id: 301,
    name: "Fried Fish",
    category: "Proteins",
    price: 1500,
    rating: 4.8,
    reviews: 125,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    stockStatus: "in_stock",
    description: "Deep fried fresh croaker fish portion.",
  },
  {
    id: 302,
    name: "Seasoned Beef (2 pcs)",
    category: "Proteins",
    price: 800,
    rating: 4.7,
    reviews: 140,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    stockStatus: "in_stock",
    description: "Two large chunks of soft seasoned beef cooked in spicy sauce.",
  },
  {
    id: 303,
    name: "Fried Chicken Portion",
    category: "Proteins",
    price: 1200,
    rating: 4.8,
    reviews: 195,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    stockStatus: "in_stock",
    description: "Crispy outer crust local chicken piece, seasoned and fried.",
  },
  {
    id: 304,
    name: "Grilled Turkey",
    category: "Proteins",
    price: 1800,
    rating: 4.9,
    reviews: 115,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    stockStatus: "in_stock",
    description: "Spiced grilled turkey wing/drumstick portion.",
  },
  {
    id: 305,
    name: "Moin Moin",
    category: "Proteins",
    price: 1200,
    rating: 4.5,
    reviews: 74,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Steamed savory bean pudding with fish and boiled egg details.",
  },
  // 4. Drinks Section
  {
    id: 401,
    name: "Cold Bottled Water",
    category: "Drinks",
    price: 300,
    rating: 4.9,
    reviews: 230,
    image: "https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Chilled pure premium bottled water.",
  },
  {
    id: 402,
    name: "Zobo Drink",
    category: "Drinks",
    price: 800,
    rating: 4.8,
    reviews: 145,
    image: "https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Crimson tea brewed from hibiscus petals, ginger, and pineapple.",
  },
  {
    id: 403,
    name: "Fresh Orange Juice",
    category: "Drinks",
    price: 600,
    rating: 4.7,
    reviews: 95,
    image: "https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "100% natural cold pressed sweet oranges.",
  },
  {
    id: 404,
    name: "Coca Cola (Can)",
    category: "Drinks",
    price: 500,
    rating: 4.6,
    reviews: 180,
    image: "https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Chilled carbonated classic soda.",
  },
  {
    id: 405,
    name: "Maltina (Bottle)",
    category: "Drinks",
    price: 700,
    rating: 4.8,
    reviews: 110,
    image: "https://images.unsplash.com/photo-1514533450685-4a0f3fa560d8?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Premium rich Nigerian non-alcoholic malt beverage.",
  },
  // 5. Rice Section
  {
    id: 501,
    name: "Jollof Rice Portion",
    category: "Rice",
    price: 1500,
    rating: 4.9,
    reviews: 320,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    stockStatus: "in_stock",
    description: "Savory tomato and bell pepper stew infused long grain parboiled rice.",
  },
  {
    id: 502,
    name: "Fried Rice Portion",
    category: "Rice",
    price: 1500,
    rating: 4.8,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    stockStatus: "in_stock",
    description: "Stir fried rice cooked with fresh sweet green peas, corn, and carrots.",
  },
  {
    id: 503,
    name: "White Rice Portion",
    category: "Rice",
    price: 1000,
    rating: 4.5,
    reviews: 115,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    stockStatus: "in_stock",
    description: "Plain steamed white rice portion, perfect with soups or stews.",
  },
  {
    id: 504,
    name: "Coconut Rice Portion",
    category: "Rice",
    price: 1600,
    rating: 4.7,
    reviews: 90,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    stockStatus: "in_stock",
    description: "Parboiled rice cooked in fresh rich coconut milk and light local spices.",
  },
  {
    id: 102,
    name: "Amala",
    category: "Swallow",
    price: 500,
    rating: 4.9,
    reviews: 165,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Traditional dark yam flour swallow, smooth and delicious.",
  },
  {
    id: 103,
    name: "Pounded Yam",
    category: "Swallow",
    price: 700,
    rating: 4.9,
    reviews: 215,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Fluffy, premium pounded yam, smooth and dense.",
  },
  {
    id: 104,
    name: "Eba (Yellow Garri)",
    category: "Swallow",
    price: 400,
    rating: 4.6,
    reviews: 95,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Made from premium pan-fried cassava flakes (Garri).",
  },
  {
    id: 105,
    name: "Fufu",
    category: "Swallow",
    price: 400,
    rating: 4.5,
    reviews: 87,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Soft and sticky fermented cassava swallow.",
  },

  // 2. Soups Section
  {
    id: 201,
    name: "Egusi Soup",
    category: "Soups",
    price: 1200,
    rating: 4.9,
    reviews: 240,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    description: "Rich melon seed soup cooked with spinach, palm oil, and locust beans.",
  },
  {
    id: 202,
    name: "Okra Soup",
    category: "Soups",
    price: 1000,
    rating: 4.7,
    reviews: 130,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    description: "Fresh slimy okra soup cooked with local herbs and rich stock.",
  },
  {
    id: 203,
    name: "Ewedu Soup",
    category: "Soups",
    price: 900,
    rating: 4.8,
    reviews: 175,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    description: "Traditional blended jute leaves soup, perfect with Gbegiri.",
  },
  {
    id: 204,
    name: "Efo Riro (Vegetable Soup)",
    category: "Soups",
    price: 1300,
    rating: 4.9,
    reviews: 185,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 3,
    available: true,
    description: "Rich Yoruba spinach vegetable soup prepared with local spices.",
  },
  {
    id: 205,
    name: "Bitterleaf Soup",
    category: "Soups",
    price: 1200,
    rating: 4.6,
    reviews: 90,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    description: "Traditional Igbo cocoyam and washed bitterleaf soup.",
  },

  // 3. Proteins Section
  {
    id: 301,
    name: "Fried Fish",
    category: "Proteins",
    price: 1500,
    rating: 4.8,
    reviews: 125,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    description: "Deep fried fresh croaker fish portion.",
  },
  {
    id: 302,
    name: "Seasoned Beef (2 pcs)",
    category: "Proteins",
    price: 800,
    rating: 4.7,
    reviews: 140,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    description: "Two large chunks of soft seasoned beef cooked in spicy sauce.",
  },
  {
    id: 303,
    name: "Fried Chicken Portion",
    category: "Proteins",
    price: 1200,
    rating: 4.8,
    reviews: 195,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    description: "Crispy outer crust local chicken piece, seasoned and fried.",
  },
  {
    id: 304,
    name: "Grilled Turkey",
    category: "Proteins",
    price: 1800,
    rating: 4.9,
    reviews: 115,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    description: "Spiced grilled turkey wing/drumstick portion.",
  },
  {
    id: 305,
    name: "Moin Moin",
    category: "Proteins",
    price: 1200,
    rating: 4.5,
    reviews: 74,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Steamed savory bean pudding with fish and boiled egg details.",
  },

  // 4. Drinks Section
  {
    id: 401,
    name: "Cold Bottled Water",
    category: "Drinks",
    price: 300,
    rating: 4.9,
    reviews: 230,
    image: "https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Chilled pure premium bottled water.",
  },
  {
    id: 402,
    name: "Zobo Drink",
    category: "Drinks",
    price: 800,
    rating: 4.8,
    reviews: 145,
    image: "https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Crimson tea brewed from hibiscus petals, ginger, and pineapple.",
  },
  {
    id: 403,
    name: "Fresh Orange Juice",
    category: "Drinks",
    price: 600,
    rating: 4.7,
    reviews: 95,
    image: "https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "100% natural cold pressed sweet oranges.",
  },
  {
    id: 404,
    name: "Coca Cola (Can)",
    category: "Drinks",
    price: 500,
    rating: 4.6,
    reviews: 180,
    image: "https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Chilled carbonated classic soda.",
  },
  {
    id: 405,
    name: "Maltina (Bottle)",
    category: "Drinks",
    price: 700,
    rating: 4.8,
    reviews: 110,
    image: "https://images.unsplash.com/photo-1514533450685-4a0f3fa560d8?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Premium rich Nigerian non-alcoholic malt beverage.",
  },

  // 5. Rice Section
  {
    id: 501,
    name: "Jollof Rice Portion",
    category: "Rice",
    price: 1500,
    rating: 4.9,
    reviews: 320,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    spicyLevel: 2,
    available: true,
    description: "Savory tomato and bell pepper stew infused long grain parboiled rice.",
  },
  {
    id: 502,
    name: "Fried Rice Portion",
    category: "Rice",
    price: 1500,
    rating: 4.8,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    description: "Stir fried rice cooked with fresh sweet green peas, corn, and carrots.",
  },
  {
    id: 503,
    name: "White Rice Portion",
    category: "Rice",
    price: 1000,
    rating: 4.5,
    reviews: 115,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "Plain steamed white rice portion, perfect with soups or stews.",
  },
  {
    id: 504,
    name: "Coconut Rice Portion",
    category: "Rice",
    price: 1600,
    rating: 4.7,
    reviews: 90,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561141?w=400&h=300&fit=crop",
    spicyLevel: 1,
    available: true,
    description: "Parboiled rice cooked in fresh rich coconut milk and light local spices.",
  },
];

const DEFAULT_RIDERS: Rider[] = [
  {
    id: "rider_1",
    name: "Emeka Johnson",
    phone: "+234 (0) 701 234 5678",
    email: "emeka@delivery.com",
    status: "active",
    activeOrders: 0,
    totalDeliveries: 156,
    rating: 4.9,
    vehicleType: "motorcycle",
    joinedDate: "2026-01-01",
  },
  {
    id: "rider_2",
    name: "Chinedu Obi",
    phone: "+234 (0) 702 345 6789",
    email: "chinedu@delivery.com",
    status: "active",
    activeOrders: 0,
    totalDeliveries: 124,
    rating: 4.7,
    vehicleType: "motorcycle",
    joinedDate: "2026-01-05",
  },
];

const INITIAL_ORDERS: Order[] = [];

function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialDb: DatabaseSchema = {
        meals: DEFAULT_MEALS,
        orders: INITIAL_ORDERS,
        riders: DEFAULT_RIDERS,
        riderLocations: {},
      };
      writeDb(initialDb);
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data) as DatabaseSchema;
  } catch (err) {
    console.error("Error reading db", err);
    return {
      meals: DEFAULT_MEALS,
      orders: INITIAL_ORDERS,
      riders: DEFAULT_RIDERS,
      riderLocations: {},
    };
  }
}

function writeDb(data: DatabaseSchema) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing db", err);
  }
}

async function getMealsFromSupabase(): Promise<Meal[] | null> {
  if (!isSupabaseConfigured() || !supabase) return null;

  try {
    const { data, error } = await supabase.from("meals").select("*").order("id", { ascending: true });
    if (error || !data) {
      if (error) console.error("Supabase getMeals error", error);
      return null;
    }

    return (data as Meal[]).map((meal) => ({
      ...meal,
      available: meal.available ?? true,
      stockStatus: meal.stockStatus ?? "in_stock",
    }));
  } catch (err) {
    console.error("Supabase getMeals threw", err);
    return null;
  }
}

export const db = {
  getMeals: async () => {
    const fromSupabase = await getMealsFromSupabase();
    if (fromSupabase) return fromSupabase;
    return readDb().meals;
  },
  addMeal: async (mealData: Omit<Meal, "id">) => {
    const existingMeals = (await getMealsFromSupabase()) ?? readDb().meals;
    const newMeal: Meal = {
      id: existingMeals.length > 0 ? Math.max(...existingMeals.map((m) => m.id)) + 1 : 1,
      rating: 4.5,
      reviews: 1,
      ...mealData,
    };

    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from("meals").insert(newMeal);
      if (error) throw new Error(error.message);
    } else {
      const data = readDb();
      data.meals.push(newMeal);
      writeDb(data);
    }
    return newMeal;
  },
  updateMeal: async (id: number, mealData: Partial<Meal>) => {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase
        .from("meals")
        .update(mealData)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error || !data) return null;
      return data as Meal;
    }
    const data = readDb();
    const idx = data.meals.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    data.meals[idx] = { ...data.meals[idx], ...mealData };
    writeDb(data);
    return data.meals[idx];
  },
  deleteMeal: async (id: number) => {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from("meals").delete().eq("id", id);
      return !error;
    }
    const data = readDb();
    const idx = data.meals.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    data.meals.splice(idx, 1);
    writeDb(data);
    return true;
  },
  getRiders: () => readDb().riders,
  addRider: (riderData: Omit<Rider, "id">) => {
    const data = readDb();
    const newRider: Rider = {
      id: "rider_" + Math.random().toString(36).substring(2, 9),
      ...riderData,
    };
    data.riders.push(newRider);
    writeDb(data);
    return newRider;
  },
  deleteRider: (id: string) => {
    const data = readDb();
    const idx = data.riders.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    data.riders.splice(idx, 1);
    writeDb(data);
    return true;
  },
  getOrders: () => readDb().orders,
  getOrderById: (id: string) => {
    const orders = readDb().orders;
    const lower = id.toLowerCase();
    return orders.find(
      (o) =>
        o.id.toLowerCase() === lower ||
        (o.orderCode && o.orderCode.toLowerCase() === lower)
    );
  },
  getOrderByCode: (code: string) => {
    const orders = readDb().orders;
    const lower = code.toLowerCase();
    return orders.find(
      (o) =>
        (o.orderCode && o.orderCode.toLowerCase() === lower) ||
        o.id.toLowerCase() === lower
    );
  },
  getOrdersByPhone: (phone: string) => readDb().orders.filter((o) => o.customerPhone === phone),
  cancelOrder: (id: string, reason?: string) => {
    const data = readDb();
    const idx = data.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    const cancellable = ["pending_payment", "payment_under_review"];
    if (!cancellable.includes(data.orders[idx].status)) return null;
    data.orders[idx].status = "cancelled";
    if (reason) (data.orders[idx] as any).cancelReason = reason;
    writeDb(data);
    broadcastOrderUpdate(id, data.orders[idx]);
    return data.orders[idx];
  },
  createOrder: (orderData: Omit<Order, "id" | "createdAt" | "status">) => {
    const data = readDb();
    const newOrder: Order = {
      id: "order_" + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      status: "pending_payment",
      ...orderData,
    };
    data.orders.push(newOrder);
    writeDb(data);
    return newOrder;
  },
  updateOrder: (id: string, orderData: Partial<Order>) => {
    const data = readDb();
    const idx = data.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    data.orders[idx] = { ...data.orders[idx], ...orderData };
    writeDb(data);
    return data.orders[idx];
  },
  updateOrderStatus: (id: string, status: any) => {
    const data = readDb();
    const idx = data.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    data.orders[idx].status = status;
    writeDb(data);
    
    // Broadcast status change to SSE subscribers
    broadcastOrderUpdate(id, data.orders[idx]);
    return data.orders[idx];
  },
  confirmPayment: (id: string) => {
    const data = readDb();
    const idx = data.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    
    const randomCode = "ZLK-" + Math.floor(1000 + Math.random() * 9000);
    data.orders[idx].status = "payment_confirmed";
    data.orders[idx].orderCode = randomCode;
    writeDb(data);
    
    broadcastOrderUpdate(id, data.orders[idx]);
    return data.orders[idx];
  },
  assignRider: (orderId: string, riderId: string) => {
    const data = readDb();
    const orderIdx = data.orders.findIndex((o) => o.id === orderId);
    const rider = data.riders.find((r) => r.id === riderId);
    if (orderIdx === -1 || !rider) return null;
    
    data.orders[orderIdx].riderId = riderId;
    data.orders[orderIdx].riderName = rider.name;
    data.orders[orderIdx].status = "preparing";
    
    // Increment active orders for rider
    const rIdx = data.riders.findIndex((r) => r.id === riderId);
    if (rIdx !== -1) {
      data.riders[rIdx].status = "on_delivery";
      data.riders[rIdx].activeOrders++;
    }
    
    writeDb(data);
    broadcastOrderUpdate(orderId, data.orders[orderIdx]);
    return data.orders[orderIdx];
  },
  updateRiderLocation: (riderId: string, lat: number, lng: number) => {
    const data = readDb();
    const loc: RiderLocation = {
      riderId,
      lat,
      lng,
      updatedAt: new Date().toISOString(),
    };
    data.riderLocations[riderId] = loc;
    writeDb(data);
    
    // Find all active orders for this rider and broadcast coordinates
    data.orders.forEach((order) => {
      if (order.riderId === riderId && order.status === "out_for_delivery") {
        broadcastOrderUpdate(order.id, order, loc);
      }
    });
    return loc;
  },
};

// Admin SSE client registry
const adminSseClients: any[] = [];

export function registerAdminSseClient(res: any) {
  adminSseClients.push(res);
}

export function unregisterAdminSseClient(res: any) {
  const idx = adminSseClients.indexOf(res);
  if (idx !== -1) adminSseClients.splice(idx, 1);
}

export function broadcastAdminNotification(notification: AdminNotification) {
  adminSseClients.forEach((client) => {
    client.write(`data: ${JSON.stringify(notification)}\n\n`);
  });
}

// SSE connections registry
const sseClients: Record<string, any[]> = {};

export function registerSseClient(orderId: string, res: any) {
  if (!sseClients[orderId]) {
    sseClients[orderId] = [];
  }
  sseClients[orderId].push(res);
}

export function unregisterSseClient(res: any) {
  Object.keys(sseClients).forEach((orderId) => {
    sseClients[orderId] = sseClients[orderId].filter((client) => client !== res);
  });
}

function broadcastOrderUpdate(orderId: string, order: Order, location?: RiderLocation) {
  const clients = sseClients[orderId] || [];
  clients.forEach((client) => {
    client.write(`data: ${JSON.stringify({ order, location })}\n\n`);
  });
}
