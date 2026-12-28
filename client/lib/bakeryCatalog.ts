import { Meal } from "@shared/api";

export const BAKERY_CATEGORIES = [
  { name: "Breads", emoji: "🍞", description: "Loaves for every table" },
  { name: "Pastries", emoji: "🥐", description: "Golden, flaky favourites" },
  {
    name: "Cakes & Treats",
    emoji: "🍰",
    description: "A little something sweet",
  },
  { name: "Drinks", emoji: "☕", description: "Something lovely to sip" },
  {
    name: "Bakery Boxes",
    emoji: "🎁",
    description: "Ready-made sharing boxes",
  },
] as const;

const SAMPLE_IMAGE = {
  bread:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&h=700&fit=crop",
  croissant:
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&h=700&fit=crop",
  pie: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&h=700&fit=crop",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&h=700&fit=crop",
  brownie:
    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900&h=700&fit=crop",
  water:
    "https://images.unsplash.com/photo-1544432338-991c76fb7ea8?w=900&h=700&fit=crop",
  juice:
    "https://images.unsplash.com/photo-1600788148184-eb2a5ad0b15e?w=900&h=700&fit=crop",
  coffee:
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&h=700&fit=crop",
  box: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=900&h=700&fit=crop",
} as const;

export const SAMPLE_BAKERY_PRODUCTS: Meal[] = [
  {
    id: 101,
    name: "Soft White Loaf",
    category: "Breads",
    price: 2200,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.bread,
    spicyLevel: 0,
    available: true,
    description:
      "A soft everyday loaf with a tender crumb, perfect for breakfast.",
    stockStatus: "in_stock",
  },
  {
    id: 102,
    name: "Agege Bread",
    category: "Breads",
    price: 1800,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.bread,
    spicyLevel: 0,
    available: true,
    description:
      "A pillowy, slightly sweet take on a much-loved Nigerian classic.",
    stockStatus: "in_stock",
  },
  {
    id: 103,
    name: "Whole Wheat Loaf",
    category: "Breads",
    price: 2500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.bread,
    spicyLevel: 0,
    available: true,
    description: "A hearty sliced loaf with a warm, nutty flavour.",
    stockStatus: "in_stock",
  },
  {
    id: 201,
    name: "Butter Croissant",
    category: "Pastries",
    price: 1500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.croissant,
    spicyLevel: 0,
    available: true,
    description: "A flaky, golden pastry with delicate buttery layers.",
    stockStatus: "in_stock",
  },
  {
    id: 202,
    name: "Chocolate Croissant",
    category: "Pastries",
    price: 1800,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.croissant,
    spicyLevel: 0,
    available: true,
    description: "Crisp, airy layers wrapped around a rich chocolate centre.",
    stockStatus: "in_stock",
  },
  {
    id: 203,
    name: "Classic Meat Pie",
    category: "Pastries",
    price: 1200,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.pie,
    spicyLevel: 0,
    available: true,
    description: "A golden pastry with a savoury, well-seasoned filling.",
    stockStatus: "in_stock",
  },
  {
    id: 301,
    name: "Vanilla Cupcake",
    category: "Cakes & Treats",
    price: 1000,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.cake,
    spicyLevel: 0,
    available: true,
    description: "A light vanilla cupcake with a smooth buttercream topping.",
    stockStatus: "in_stock",
  },
  {
    id: 303,
    name: "Fudge Brownie",
    category: "Cakes & Treats",
    price: 1400,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.brownie,
    spicyLevel: 0,
    available: true,
    description: "A rich chocolate brownie with a soft, fudgy centre.",
    stockStatus: "in_stock",
  },
  {
    id: 305,
    name: "Mini Vanilla Cake",
    category: "Cakes & Treats",
    price: 4500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.cake,
    spicyLevel: 0,
    available: true,
    description: "A petite celebration cake made for sharing.",
    stockStatus: "in_stock",
  },
  {
    id: 401,
    name: "Bottled Water",
    category: "Drinks",
    price: 500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.water,
    spicyLevel: 0,
    available: true,
    description: "Chilled bottled water to enjoy alongside your bake.",
    stockStatus: "in_stock",
  },
  {
    id: 402,
    name: "Fresh Orange Juice",
    category: "Drinks",
    price: 1500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.juice,
    spicyLevel: 0,
    available: true,
    description: "A bright, citrusy drink served chilled.",
    stockStatus: "in_stock",
  },
  {
    id: 403,
    name: "Iced Coffee",
    category: "Drinks",
    price: 1800,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.coffee,
    spicyLevel: 0,
    available: true,
    description:
      "A cool coffee drink that pairs beautifully with a sweet treat.",
    stockStatus: "in_stock",
  },
  {
    id: 501,
    name: "Morning Treat Box",
    category: "Bakery Boxes",
    price: 8500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.croissant,
    spicyLevel: 0,
    available: true,
    description: "A breakfast assortment of pastries and sweet bites.",
    stockStatus: "in_stock",
  },
  {
    id: 502,
    name: "Pastry Mix Box",
    category: "Bakery Boxes",
    price: 7500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.box,
    spicyLevel: 0,
    available: true,
    description: "A shareable selection of assorted bakery pastries.",
    stockStatus: "in_stock",
  },
  {
    id: 504,
    name: "Celebration Box",
    category: "Bakery Boxes",
    price: 12000,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.cake,
    spicyLevel: 0,
    available: true,
    description: "A cheerful assortment of small cakes and sweet treats.",
    stockStatus: "in_stock",
  },
  {
    id: 104,
    name: "Coconut Bread",
    category: "Breads",
    price: 2200,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.bread,
    spicyLevel: 0,
    available: true,
    description: "A fragrant, gently sweet loaf with a hint of coconut.",
    stockStatus: "in_stock",
  },
  {
    id: 204,
    name: "Chicken Pie",
    category: "Pastries",
    price: 1400,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.pie,
    spicyLevel: 0,
    available: true,
    description: "A flaky hand pie with a comforting chicken filling.",
    stockStatus: "in_stock",
  },
  {
    id: 304,
    name: "Banana Bread Slice",
    category: "Cakes & Treats",
    price: 1100,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.bread,
    spicyLevel: 0,
    available: true,
    description: "A tender slice with a gently sweet, home-baked flavour.",
    stockStatus: "in_stock",
  },
  {
    id: 404,
    name: "Hot Chocolate",
    category: "Drinks",
    price: 1600,
    rating: 0,
    reviews: 0,
    image:
      "https://images.unsplash.com/photo-1542990253-0b8be5b0bfb7?w=900&h=700&fit=crop",
    spicyLevel: 0,
    available: true,
    description: "A cosy cup of chocolate for a slow, sweet moment.",
    stockStatus: "in_stock",
  },
  {
    id: 503,
    name: "Bread & Spread Box",
    category: "Bakery Boxes",
    price: 6500,
    rating: 0,
    reviews: 0,
    image: SAMPLE_IMAGE.bread,
    spicyLevel: 0,
    available: true,
    description: "A simple sharing box built around bread and accompaniments.",
    stockStatus: "in_stock",
  },
];

export function getCategoryEmoji(category: string) {
  return (
    BAKERY_CATEGORIES.find((item) => item.name === category)?.emoji ?? "🥖"
  );
}

export function getCategoryIllustration(category: string) {
  switch (category) {
    case "Breads":
      return "/images/bakery-bread.svg";
    case "Pastries":
      return "/images/bakery-pastry.svg";
    case "Cakes & Treats":
      return "/images/bakery-cake.svg";
    case "Drinks":
      return "/images/bakery-drink.svg";
    case "Bakery Boxes":
      return "/images/bakery-box.svg";
    default:
      return "/images/bakery-bread.svg";
  }
}
