import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
} from "lucide-react";
import { Meal } from "@shared/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import ProductImage from "../components/ProductImage";
import { useCart } from "../hooks/useCart";
import {
  BAKERY_CATEGORIES,
  getCategoryEmoji,
  SAMPLE_BAKERY_PRODUCTS,
} from "../lib/bakeryCatalog";
import { apiFetch } from "../lib/api";

function formatPrice(price: number) {
  return `₦${price.toLocaleString()}`;
}

export default function Menu() {
  const { cartItems, addToCart, subtotal } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isDemo, setIsDemo] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Meal | null>(null);

  const selectedCategory = searchParams.get("category") || "All";

  const loadProducts = async () => {
    setLoading(true);
    setLoadError("Live products are not connected right now.");
    try {
      const response = await apiFetch("/api/meals");
      if (!response.ok)
        throw new Error("The bakery catalog could not be loaded.");
      const data: unknown = await response.json();
      if (!Array.isArray(data))
        throw new Error("The bakery catalog response was invalid.");
      const liveProducts = data as Meal[];
      if (liveProducts.length === 0) {
        setProducts(SAMPLE_BAKERY_PRODUCTS);
        setIsDemo(true);
        setLoadError("No live products are published yet.");
      } else {
        setProducts(liveProducts);
        setIsDemo(false);
        setLoadError("");
      }
    } catch (error) {
      console.error("Could not load bakery products:", error);
      setProducts(SAMPLE_BAKERY_PRODUCTS);
      setIsDemo(true);
      setLoadError("The live catalog could not be reached.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  useEffect(() => {
    const productId = Number(searchParams.get("product"));
    if (!productId || products.length === 0) return;
    setSelectedProduct(
      products.find((product) => product.id === productId) ?? null,
    );
  }, [products, searchParams]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const setCategory = (category: string) => {
    const next = new URLSearchParams(searchParams);
    if (category === "All") next.delete("category");
    else next.set("category", category);
    setSearchParams(next, { replace: true });
  };

  const openProduct = (product: Meal) => {
    setSelectedProduct(product);
    const next = new URLSearchParams(searchParams);
    next.set("product", String(product.id));
    setSearchParams(next, { replace: true });
  };

  const closeProduct = (open: boolean) => {
    if (open) return;
    setSelectedProduct(null);
    const next = new URLSearchParams(searchParams);
    next.delete("product");
    setSearchParams(next, { replace: true });
  };

  const quantityFor = (id: number) =>
    cartItems.find((item) => item.mealId === id)?.quantity ?? 0;

  const productIsAvailable = (product: Meal) =>
    product.available && product.stockStatus !== "finished";

  const renderQuantityControl = (product: Meal) => {
    if (isDemo) {
      return (
        <Button
          disabled
          className="h-10 w-full rounded-full bg-[#E9DFD2] text-xs font-bold text-[#75675B]"
        >
          Sample only
        </Button>
      );
    }

    const quantity = quantityFor(product.id);
    if (quantity === 0) {
      return (
        <Button
          onClick={(event) => {
            event.stopPropagation();
            addToCart(product, 1);
          }}
          disabled={!productIsAvailable(product)}
          className="h-10 w-full rounded-full bg-brand-orange text-xs font-bold text-white hover:bg-brand-orange-dark disabled:bg-[#D8D0C8]"
        >
          {productIsAvailable(product) ? (
            <>
              <Plus className="mr-1.5 h-4 w-4" />
              Add to bag
            </>
          ) : (
            "Sold out"
          )}
        </Button>
      );
    }

    return (
      <div className="flex h-10 items-center justify-between overflow-hidden rounded-full border border-[#DCC8B7] bg-[#FBF6EE]">
        <button
          aria-label={`Remove one ${product.name}`}
          onClick={(event) => {
            event.stopPropagation();
            addToCart(product, quantity - 1);
          }}
          className="flex h-full w-12 items-center justify-center text-brand-orange hover:bg-[#F1E5D6]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="text-sm font-extrabold">{quantity} in bag</span>
        <button
          aria-label={`Add one ${product.name}`}
          disabled={!productIsAvailable(product)}
          onClick={(event) => {
            event.stopPropagation();
            addToCart(product, quantity + 1);
          }}
          className="flex h-full w-12 items-center justify-center text-brand-orange hover:bg-[#F1E5D6] disabled:text-gray-300"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-brand-cream pb-28 text-brand-ink md:pb-16">
      <section className="bg-[#F3E7D7] px-4 pb-7 pt-5 sm:px-6 sm:pb-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-orange">
            The bakery counter
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                What sounds good?
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#75675B]">
                Browse individual bakes and drinks, or choose a ready-made box
                to share.
              </p>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86776B]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search the bakery"
                aria-label="Search products"
                className="h-12 w-full rounded-full border border-[#E2D2C0] bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-[#9A8B7E] focus:border-brand-orange focus:ring-2 focus:ring-[#A34B35]/10"
              />
            </div>
          </div>

          <div className="scrollbar-hide -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {["All", ...BAKERY_CATEGORIES.map(({ name }) => name)].map(
              (category) => (
                <button
                  key={category}
                  onClick={() => setCategory(category)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold transition ${
                    selectedCategory === category
                      ? "border-brand-orange bg-brand-orange text-white shadow-sm"
                      : "border-[#E2D2C0] bg-white/80 text-[#63564C] hover:border-[#C99A83]"
                  }`}
                >
                  {category !== "All" && (
                    <span>{getCategoryEmoji(category)}</span>
                  )}
                  {category}
                </button>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              {selectedCategory === "All"
                ? "All the good things"
                : selectedCategory}
            </h2>
            {!loading && !loadError && (
              <p className="mt-1 text-xs text-[#84766B]">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </p>
            )}
          </div>
          <Link
            to="/cart"
            className="flex items-center gap-2 rounded-full border border-[#E2D2C0] bg-white px-4 py-2.5 text-xs font-bold text-brand-ink md:hidden"
          >
            <ShoppingBag className="h-4 w-4 text-brand-orange" />
            Bag ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
          </Link>
        </div>

        {isDemo && (
          <div
            role="status"
            className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#E8D3B5] bg-[#FBF3E7] px-4 py-4 text-sm text-[#715B44] sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div>
              <p className="font-bold text-brand-ink">
                Sample catalogue preview
              </p>
              <p className="mt-1 text-xs leading-5">
                {loadError} These example items cannot be added to your bag.
              </p>
            </div>
            <Button
              onClick={() => void loadProducts()}
              className="min-h-10 rounded-full border border-[#D8B7A5] bg-white px-4 text-xs font-bold text-brand-orange shadow-none hover:bg-[#FFF9F1]"
            >
              Retry live catalog
            </Button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-60 items-center justify-center rounded-3xl border border-[#EBE1D6] bg-white">
            <Loader2 className="h-8 w-8 animate-spin text-brand-orange" />
          </div>
        ) : loadError && !isDemo ? (
          <div className="rounded-3xl border border-[#E7D7C5] bg-white p-8 text-center">
            <p className="font-display text-lg font-bold">
              The bakery counter is taking a moment.
            </p>
            <p className="mt-2 text-sm text-[#75675B]">{loadError}</p>
            <Button
              onClick={() => void loadProducts()}
              className="mt-5 rounded-full bg-brand-orange px-6 text-white hover:bg-brand-orange-dark"
            >
              Try again
            </Button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, index) => {
              const available = productIsAvailable(product);
              return (
                <article
                  key={product.id}
                  className={`group overflow-hidden rounded-2xl border border-[#EBE1D6] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:rounded-3xl ${
                    filteredProducts.length % 3 === 1 &&
                    index === filteredProducts.length - 1
                      ? "md:col-start-2 xl:col-start-auto"
                      : ""
                  }`}
                >
                  <button
                    onClick={() => openProduct(product)}
                    className="block w-full text-left"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#F1E5D6]">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        category={product.category}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {!available && (
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#75675B]">
                          Sold out
                        </span>
                      )}
                    </div>
                    <div className="px-3.5 pb-2 pt-3 sm:px-4 sm:pt-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-brand-orange">
                        {product.category}
                      </p>
                      <h3 className="mt-1 truncate font-display text-sm font-bold sm:text-base">
                        {product.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-[#84766B] sm:text-xs">
                        {product.description}
                      </p>
                      <p className="mt-2 text-sm font-extrabold">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </button>
                  <div className="px-3.5 pb-3.5 pt-1 sm:px-4 sm:pb-4">
                    {renderQuantityControl(product)}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#D9C7B6] bg-white/70 px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1E5D6] text-3xl">
              {search ? <Search className="h-6 w-6 text-brand-orange" /> : "🍞"}
            </div>
            <h2 className="font-display mt-4 text-lg font-bold">
              {products.length === 0
                ? "Our bakery shelf is getting ready."
                : "No bakes found"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#75675B]">
              {products.length === 0
                ? "Please check back soon for breads, pastries, cakes, and bakery boxes."
                : "Try another search or choose a different category."}
            </p>
            {(search || selectedCategory !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="mt-4 text-sm font-bold text-brand-orange hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>

      {cartItems.length > 0 && (
        <div className="fixed bottom-[4.5rem] left-4 right-4 z-40 md:hidden">
          <Link
            to="/cart"
            className="flex min-h-14 items-center justify-between rounded-2xl bg-[#3B2B24] px-5 text-white shadow-xl"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              <ShoppingBag className="h-4 w-4" />
              View bag (
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)})
            </span>
            <span className="flex items-center gap-2 text-sm font-extrabold">
              {formatPrice(subtotal)}
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      )}

      <Dialog open={Boolean(selectedProduct)} onOpenChange={closeProduct}>
        {selectedProduct && (
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-0 bg-brand-cream p-0 sm:max-w-xl">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F1E5D6]">
              <ProductImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
                category={selectedProduct.category}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-brand-orange">
                {isDemo ? "Sample preview" : selectedProduct.category}
              </span>
            </div>
            <div className="p-5 sm:p-7">
              <DialogTitle className="font-display text-2xl font-extrabold text-brand-ink sm:text-3xl">
                {selectedProduct.name}
              </DialogTitle>
              <DialogDescription className="mt-3 text-sm leading-6 text-[#75675B]">
                {selectedProduct.description ||
                  "A lovely choice from Joaquin Bakery."}
              </DialogDescription>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E6D8C8] pt-5">
                <span className="font-display text-xl font-extrabold">
                  {formatPrice(selectedProduct.price)}
                </span>
                <div className="w-44">
                  {renderQuantityControl(selectedProduct)}
                </div>
              </div>
              {quantityFor(selectedProduct.id) > 0 && (
                <p className="mt-3 flex items-center justify-end gap-1 text-xs font-semibold text-brand-sage">
                  <Check className="h-3.5 w-3.5" /> Added to your bag
                </p>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>

      <footer className="border-t border-[#E9DFD2] px-4 py-6 text-center text-xs text-[#75675B]">
        © 2025 Joaquin Bakery. All rights reserved.
      </footer>
    </div>
  );
}
