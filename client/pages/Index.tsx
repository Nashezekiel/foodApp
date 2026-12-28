import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Loader2,
  Pause,
  Play,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Meal } from "@shared/api";
import ProductImage from "../components/ProductImage";
import {
  BAKERY_CATEGORIES,
  SAMPLE_BAKERY_PRODUCTS,
} from "../lib/bakeryCatalog";
import { apiFetch } from "../lib/api";

function formatPrice(price: number) {
  return `₦${price.toLocaleString()}`;
}

interface ProductCarouselProps {
  products: Meal[];
  isDemo: boolean;
  loading: boolean;
  error: string;
  onRetry: () => void;
}

function ProductCarousel({
  products,
  isDemo,
  loading,
  error,
  onRetry,
}: ProductCarouselProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const slideCount = products.length;
  const currentSlide = slideCount > 0 ? activeSlide % slideCount : 0;
  const product = slideCount > 0 ? products[currentSlide] : null;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(media.matches);
    updatePreference();
    media.addEventListener("change", updatePreference);
    return () => media.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (slideCount < 2 || paused || hovered || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slideCount);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [hovered, paused, prefersReducedMotion, slideCount]);

  const changeSlide = (direction: -1 | 1) => {
    if (slideCount < 2) return;
    setActiveSlide(
      (current) => (current + direction + slideCount) % slideCount,
    );
  };

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -right-6 -top-5 h-28 w-28 rounded-full bg-[#E8C889]/40 blur-2xl" />
      <div className="absolute -bottom-6 -left-5 h-32 w-32 rounded-full bg-[#A34B35]/10 blur-2xl" />
      <div
        aria-label="Featured bakery products"
        aria-roledescription="carousel"
        role="region"
        className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border-[5px] border-white bg-[#E9D8C2] shadow-[0_24px_70px_rgba(66,43,28,0.16)] sm:aspect-[5/4] sm:rounded-[2.25rem] md:aspect-[4/3]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setHovered(true)}
        onBlurCapture={() => setHovered(false)}
      >
        {loading && !product ? (
          <div className="flex h-full items-center justify-center bg-[#F1E5D6]">
            <Loader2
              className="h-8 w-8 animate-spin text-brand-orange"
              aria-label="Loading featured products"
            />
          </div>
        ) : error && !product ? (
          <div className="flex h-full flex-col items-center justify-center bg-[#F1E5D6] px-8 text-center">
            <span className="text-4xl">🥐</span>
            <p className="mt-3 font-display text-lg font-bold text-brand-ink">
              The display is taking a moment.
            </p>
            <button
              onClick={onRetry}
              className="mt-3 text-sm font-bold text-brand-orange hover:underline"
            >
              Try loading products again
            </button>
          </div>
        ) : product ? (
          <>
            <ProductImage
              key={product.id}
              src={product.image}
              alt={product.name}
              category={product.category}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#211710]/85 via-[#211710]/15 to-transparent" />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2 sm:left-5 sm:top-5">
              <span className="rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-orange shadow-sm">
                {product.category}
              </span>
              <span className="rounded-full bg-[#3B2B24]/70 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur">
                {isDemo ? "Sample preview" : "From our display"}
              </span>
            </div>
            {slideCount > 1 && (
              <div className="absolute inset-x-3 top-1/2 z-10 flex -translate-y-1/2 justify-between sm:inset-x-4">
                <button
                  type="button"
                  onClick={() => changeSlide(-1)}
                  aria-label="Show previous product"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-brand-ink shadow-md transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => changeSlide(1)}
                  aria-label="Show next product"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-brand-ink shadow-md transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-4 bottom-4 text-white sm:inset-x-6 sm:bottom-6">
              <h2 className="font-display line-clamp-2 text-2xl font-extrabold leading-tight sm:text-3xl">
                {product.name}
              </h2>
              {product.description && (
                <p className="mt-2 line-clamp-2 max-w-md text-xs leading-5 text-white/80 sm:text-sm sm:leading-6">
                  {product.description}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="rounded-full bg-white/15 px-3.5 py-2 text-sm font-extrabold backdrop-blur sm:text-base">
                  {formatPrice(product.price)}
                </span>
                <Link
                  to={`/menu?product=${product.id}`}
                  className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-xs font-extrabold text-brand-ink transition hover:bg-[#F5EBDD] sm:px-5 sm:text-sm"
                >
                  {isDemo ? "Preview item" : "View product"}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-[#F1E5D6] px-8 text-center">
            <span className="text-5xl">🍞</span>
            <p className="mt-4 font-display text-xl font-bold text-brand-ink">
              A fresh display is on its way.
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-[#75675B]">
              Check back soon to see what is available from the bakery.
            </p>
          </div>
        )}
      </div>
      {slideCount > 1 && (
        <div className="mt-4 flex min-h-9 items-center justify-between px-1">
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Choose featured product"
          >
            {products.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSlide(index)}
                aria-label={`Show ${item.name}`}
                aria-current={index === currentSlide ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 ${
                  index === currentSlide
                    ? "w-7 bg-brand-orange"
                    : "w-2.5 bg-[#D8C9B8] hover:bg-[#B9A591]"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-[#75675B] transition hover:bg-white hover:text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Index() {
  const [products, setProducts] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setLoadError("Live products are not connected right now.");
    try {
      const response = await apiFetch("/api/meals");
      if (!response.ok)
        throw new Error("The bakery catalog could not be loaded.");
      const data: unknown = await response.json();
      if (!Array.isArray(data))
        throw new Error("The bakery catalog response was invalid.");
      const availableProducts = (data as Meal[]).filter(
        (product) => product.available && product.stockStatus !== "finished",
      );
      if (availableProducts.length === 0) {
        setProducts(SAMPLE_BAKERY_PRODUCTS);
        setIsDemo(true);
        setLoadError("No live products are published yet.");
      } else {
        setProducts(availableProducts);
        setIsDemo(false);
        setLoadError("");
      }
    } catch (error: unknown) {
      console.error("Could not load bakery products:", error);
      setProducts(SAMPLE_BAKERY_PRODUCTS);
      setIsDemo(true);
      setLoadError("The live catalog could not be reached.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const categoryFeatured = BAKERY_CATEGORIES.map((category) =>
    products.find((product) => product.category === category.name),
  ).filter((product): product is Meal => Boolean(product));
  const featured =
    categoryFeatured.length > 0 ? categoryFeatured : products.slice(0, 5);
  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      <section className="relative overflow-hidden px-4 pb-12 pt-5 sm:px-6 sm:pb-16 lg:pb-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-12">
          <div className="relative z-10 py-4 md:py-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E7D7C5] bg-white/70 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-orange">
              <Sparkles className="h-4 w-4" />
              Joaquin Bakery
            </div>
            <h1 className="font-display max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              A little joy,
              <br />
              <span className="text-brand-orange">fresh from the oven.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#75675B] sm:text-base">
              Find your everyday loaf, a flaky pastry for the road, or a
              ready-made box worth sharing.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-orange px-6 text-sm font-bold text-white shadow-lg shadow-[#A34B35]/20 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
              >
                Browse the bakery
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/track"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#DDCDBB] bg-white/70 px-6 text-sm font-bold text-brand-ink transition hover:bg-white"
              >
                Track an order
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-3 text-xs font-semibold text-[#75675B]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0E3D2] text-lg">
                🥐
              </span>
              <span>Thoughtfully baked. Carefully packed.</span>
            </div>
          </div>

          <ProductCarousel
            products={featured}
            isDemo={isDemo}
            loading={loading}
            error={loadError}
            onRetry={() => void loadProducts()}
          />
        </div>
      </section>

      <section className="border-y border-[#E9DFD2] bg-white/60 px-4 py-9 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-orange">
                Find your favourite
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
                Browse by category
              </h2>
            </div>
            <Link
              to="/menu"
              className="hidden items-center gap-1 text-sm font-bold text-brand-orange sm:inline-flex"
            >
              All products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {BAKERY_CATEGORIES.map((category) => (
              <Link
                key={category.name}
                to={`/menu?category=${encodeURIComponent(category.name)}`}
                className="group rounded-2xl border border-[#EBE1D6] bg-[#FCFAF6] p-4 transition hover:-translate-y-1 hover:border-[#D8B7A5] hover:shadow-md sm:p-5"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1E5D6] text-2xl transition group-hover:scale-105">
                  {category.emoji}
                </span>
                <h3 className="mt-4 text-sm font-extrabold">{category.name}</h3>
                <p className="mt-1 text-xs leading-5 text-[#84766B]">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-orange">
                Explore the bakery
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
                A little treat for every craving
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm font-bold text-brand-orange"
            >
              Shop all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isDemo && (
            <div
              role="status"
              className="mb-8 flex flex-col gap-3 rounded-2xl border border-[#E8D3B5] bg-[#FBF3E7] px-4 py-4 text-sm text-[#715B44] sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div>
                <p className="font-bold text-brand-ink">
                  Sample catalogue preview
                </p>
                <p className="mt-1 text-xs leading-5">
                  {loadError} These example products are for display only and
                  cannot be ordered.
                </p>
              </div>
              <button
                onClick={() => void loadProducts()}
                className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-[#D8B7A5] bg-white px-4 text-xs font-bold text-brand-orange transition hover:bg-[#FFF9F1]"
              >
                Retry live catalog
              </button>
            </div>
          )}

          {loading && products.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-3xl border border-[#EBE1D6] bg-white">
              <Loader2 className="h-7 w-7 animate-spin text-brand-orange" />
            </div>
          ) : (
            <div className="space-y-12 sm:space-y-14">
              {BAKERY_CATEGORIES.map((category) => {
                const categoryProducts = products
                  .filter((product) => product.category === category.name)
                  .slice(0, 4);

                return (
                  <div key={category.name}>
                    <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F1E5D6] text-xl">
                          {category.emoji}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display truncate text-lg font-bold sm:text-xl">
                            {category.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#84766B]">
                            {category.description}
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/menu?category=${encodeURIComponent(category.name)}`}
                        className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-bold text-brand-orange transition hover:bg-white"
                      >
                        View all <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {categoryProducts.length > 0 ? (
                      <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                        {categoryProducts.map((product, index) => (
                          <Link
                            key={product.id}
                            to={`/menu?product=${product.id}`}
                            className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EBE1D6] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:rounded-3xl ${
                              index === 3
                                ? "md:col-start-2 lg:col-start-auto"
                                : ""
                            }`}
                          >
                            <div className="relative aspect-[4/3] overflow-hidden bg-[#F1E5D6]">
                              <ProductImage
                                src={product.image}
                                alt={product.name}
                                category={product.category}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              {isDemo && (
                                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-brand-orange shadow-sm sm:left-3 sm:top-3">
                                  Sample
                                </span>
                              )}
                            </div>
                            <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                              <h4 className="line-clamp-2 min-h-10 font-display text-sm font-bold leading-5 sm:text-base">
                                {product.name}
                              </h4>
                              <p className="mt-2 line-clamp-2 min-h-9 text-[11px] leading-4 text-[#84766B] sm:text-xs">
                                {product.description}
                              </p>
                              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                                <span className="text-sm font-extrabold sm:text-base">
                                  {formatPrice(product.price)}
                                </span>
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5EBDD] text-brand-orange transition group-hover:bg-brand-orange group-hover:text-white">
                                  <ArrowUpRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#D9C7B6] bg-white/60 px-5 py-8 text-center text-sm text-[#75675B]">
                        New {category.name.toLowerCase()} are on the way.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="px-4 pb-14 sm:px-6 sm:pb-20">
        <div className="mx-auto grid max-w-6xl items-center gap-6 rounded-[2rem] bg-[#3B2B24] px-6 py-8 text-white sm:px-10 sm:py-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#E5C999]">
              Made for sharing
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
              A box for the whole table.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
              Pick a ready-made bakery box for breakfast, a gathering, or a
              thoughtful little treat.
            </p>
          </div>
          <Link
            to="/menu?category=Bakery%20Boxes"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#E9C98E] px-6 text-sm font-extrabold text-[#3B2B24] transition hover:bg-[#F1D8A9]"
          >
            <ShoppingBag className="h-4 w-4" />
            Explore bakery boxes
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#E9DFD2] bg-white/60 px-4 py-7 text-xs text-[#75675B] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p>© 2025 Joaquin Bakery. All rights reserved.</p>
          <div className="flex gap-5 font-semibold">
            <Link to="/track" className="hover:text-brand-orange">
              Track order
            </Link>
            <Link to="/login" className="hover:text-brand-orange">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
