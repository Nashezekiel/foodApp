import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { RestaurantSettings } from "@shared/api";
import { apiFetch } from "../lib/api";

const DAYS = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
] as const;

type OpeningHours = RestaurantSettings["openingHours"];

const INITIAL_SETTINGS: RestaurantSettings = {
  id: 1,
  restaurantName: "Zeplynk Eats",
  restaurantLat: 10.5105,
  restaurantLng: 7.4165,
  isAcceptingOrders: true,
  deliveryBaseFee: 250,
  deliveryPerKm: 150,
  deliveryMinFee: 300,
  deliveryMaxFee: 1500,
  deliveryRadiusKm: 20,
  openingHours: {},
};

export default function AdminSettings() {
  const [settings, setSettings] = useState<RestaurantSettings>(INITIAL_SETTINGS);
  const [hours, setHours] = useState<OpeningHours>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch("/api/restaurant-settings")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load restaurant settings.");
        const data: RestaurantSettings = await response.json();
        setSettings(data);
        setHours(data.openingHours || {});
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load settings."))
      .finally(() => setLoading(false));
  }, []);

  const updateNumber = (key: keyof RestaurantSettings, value: string) => {
    const parsed = Number(value);
    setSettings((current) => ({
      ...current,
      [key]: Number.isFinite(parsed) ? parsed : 0,
    }));
    setSaved(false);
  };

  const save = async () => {
    setError("");
    setSaved(false);
    if (settings.deliveryMaxFee < settings.deliveryMinFee) {
      setError("Maximum delivery fee must be greater than or equal to minimum delivery fee.");
      return;
    }
    setSaving(true);
    try {
      const response = await apiFetch("/api/restaurant-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, openingHours: hours }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Settings could not be saved.");
      setSettings(body);
      setHours(body.openingHours || {});
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Settings could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <ArrowLeft className="h-4 w-4" /> Admin dashboard
          </Link>
          <h1 className="font-bold text-gray-900">Restaurant Settings</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        {saved && <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">Settings saved.</div>}

        <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Ordering availability</h2>
            <p className="mt-1 text-sm text-gray-500">Pause new orders without taking the menu offline.</p>
          </div>
          <label className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 p-4">
            <span>
              <span className="block font-semibold text-gray-900">Accepting orders</span>
              <span className="text-xs text-gray-500">Customers cannot check out when this is off.</span>
            </span>
            <input
              type="checkbox"
              checked={settings.isAcceptingOrders}
              onChange={(event) => {
                setSettings({ ...settings, isAcceptingOrders: event.target.checked });
                setSaved(false);
              }}
              className="h-5 w-5 accent-orange-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-gray-700">Restaurant name</span>
            <input
              value={settings.restaurantName}
              onChange={(event) => {
                setSettings({ ...settings, restaurantName: event.target.value });
                setSaved(false);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </label>
        </section>

        <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Delivery area and fees</h2>
            <p className="mt-1 text-sm text-gray-500">Fees are recalculated by the server using the restaurant and delivery coordinates.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              ["restaurantLat", "Restaurant latitude"],
              ["restaurantLng", "Restaurant longitude"],
              ["deliveryBaseFee", "Base fee (₦)"],
              ["deliveryPerKm", "Additional fee per km (₦)"],
              ["deliveryMinFee", "Minimum fee (₦)"],
              ["deliveryMaxFee", "Maximum fee (₦)"],
              ["deliveryRadiusKm", "Delivery radius (km)"],
            ] as const).map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-sm font-semibold text-gray-700">{label}</span>
                <input
                  type="number"
                  min="0"
                  step={key === "restaurantLat" || key === "restaurantLng" || key === "deliveryRadiusKm" ? "0.0001" : "50"}
                  value={settings[key]}
                  onChange={(event) => updateNumber(key, event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Opening hours</h2>
            <p className="mt-1 text-sm text-gray-500">Unset days remain open all day. Set a day to closed or choose its local opening and closing times (WAT).</p>
          </div>
          <div className="divide-y divide-gray-100">
            {DAYS.map(([key, label]) => {
              const value = hours[key];
              const closed = value === null;
              const open = value?.open || "09:00";
              const close = value?.close || "22:00";
              return (
                <div key={key} className="grid items-center gap-3 py-3 sm:grid-cols-[1fr_auto_auto_auto]">
                  <span className="text-sm font-semibold text-gray-800">{label}</span>
                  <label className="flex items-center gap-2 text-xs text-gray-600">
                    <input
                      type="checkbox"
                      checked={closed}
                      onChange={(event) => {
                        setHours((previous) => ({
                          ...previous,
                          [key]: event.target.checked ? null : { open: "09:00", close: "22:00" },
                        }));
                        setSaved(false);
                      }}
                      className="accent-orange-500"
                    />
                    Closed
                  </label>
                  <input
                    aria-label={`${label} opens`}
                    type="time"
                    disabled={closed}
                    value={open}
                    onChange={(event) => {
                      setHours((previous) => ({
                        ...previous,
                        [key]: { open: event.target.value, close },
                      }));
                      setSaved(false);
                    }}
                    className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm disabled:bg-gray-100"
                  />
                  <input
                    aria-label={`${label} closes`}
                    type="time"
                    disabled={closed}
                    value={close}
                    onChange={(event) => {
                      setHours((previous) => ({
                        ...previous,
                        [key]: { open, close: event.target.value },
                      }));
                      setSaved(false);
                    }}
                    className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm disabled:bg-gray-100"
                  />
                </div>
              );
            })}
          </div>
        </section>

        <Button onClick={save} disabled={saving} className="w-full bg-orange-500 py-6 font-bold hover:bg-orange-600">
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save restaurant settings
        </Button>
      </main>
    </div>
  );
}
