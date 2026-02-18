import { useState } from "react";
import { useSettings, useAuth, useCurrency } from "../hooks/useStore";
import CurrencySelector from "../components/ui/CurrencySelector";
import { Input } from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { DEFAULT_EXCHANGE_RATES } from "../constants/currencies";
import { puterStore } from "../store/puterStore";

export default function Settings() {
  const { settings, updateSettings } = useSettings();
  const { user, updateProfile, logout } = useAuth();
  const { exchangeRates, updateExchangeRates } = useCurrency();
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [rateInput, setRateInput] = useState(
    JSON.stringify(exchangeRates, null, 2),
  );
  const [rateError, setRateError] = useState("");

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSaveProfile = () => {
    updateProfile(profile);
    showSaved();
  };

  const handleSaveRates = () => {
    try {
      const parsed = JSON.parse(rateInput);
      updateExchangeRates(parsed);
      setRateError("");
      showSaved();
    } catch {
      setRateError("Invalid JSON format");
    }
  };

  const handleClearData = async () => {
    if (
      window.confirm(
        "Are you sure? This will permanently delete ALL your transactions, budgets, and settings from cloud + local storage. This cannot be undone.",
      )
    ) {
      // Intentional wipe — delete from puter.kv AND localStorage
      if (typeof window !== "undefined" && window.puter) {
        try {
          await window.puter.kv.del("ledger_v1_state");
        } catch {}
      }
      localStorage.removeItem("ledger_v1_state");
      window.location.href = "/login";
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="section-title">Settings</h2>
        <p className="text-slate-dim text-sm mt-1">
          Manage your preferences and account
        </p>
      </div>

      {saved && (
        <Alert variant="success" message="Settings saved successfully!" />
      )}

      {/* Profile */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">
          Profile
        </h3>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-obsidian-900 font-bold text-xl">
            {profile.name ? profile.name[0].toUpperCase() : "U"}
          </div>
          <div>
            <p className="text-white font-medium">{profile.name || "User"}</p>
            <p className="text-slate-dim text-sm">{profile.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            value={profile.name}
            onChange={(e) =>
              setProfile((p) => ({ ...p, name: e.target.value }))
            }
            placeholder="John Smith"
            disabled={!!user?.uuid} // Disable name/email editing if using Puter sync, since profile is managed by Puter
          />
          <Input
            label="Email"
            type="email"
            value={profile.email}
            onChange={(e) =>
              setProfile((p) => ({ ...p, email: e.target.value }))
            }
            placeholder="you@example.com"
            disabled={!!user?.uuid} // Disable name/email editing if using Puter sync, since profile is managed by Puter
          />
        </div>
        <button
          onClick={handleSaveProfile}
          className="btn-primary text-sm py-2 px-6"
        >
          Save Profile
        </button>
      </div>

      {/* Preferences */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">
          Preferences
        </h3>

        <CurrencySelector
          label="Default Currency"
          value={settings.defaultCurrency}
          onChange={(v) => updateSettings({ defaultCurrency: v })}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-light uppercase tracking-wider">
            Theme
          </label>
          <div className="flex gap-3">
            {["dark", "light"].map((t) => (
              <button
                key={t}
                onClick={() => updateSettings({ theme: t })}
                className={`px-5 py-2.5 rounded-xl text-sm capitalize transition-all border ${
                  settings.theme === t
                    ? "bg-gold-500/10 text-gold-400 border-gold-500/30"
                    : "bg-white/5 text-slate-dim border-white/5 hover:text-white"
                }`}
              >
                {t === "dark" ? "🌙 Dark" : "☀️ Light"}
              </button>
            ))}
          </div>
          <p className="text-slate-dim text-xs">
            Full light mode theming coming soon
          </p>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-white text-sm font-medium">
              Budget Notifications
            </p>
            <p className="text-slate-dim text-xs mt-0.5">
              Alert when approaching budget limits
            </p>
          </div>
          <button
            onClick={() =>
              updateSettings({ notifications: !settings.notifications })
            }
            className={`w-12 h-6 rounded-full transition-all duration-200 relative ${
              settings.notifications ? "bg-gold-500" : "bg-white/10"
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-200 ${
                settings.notifications ? "left-[26px]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <button
          onClick={() => updateSettings(settings)}
          className="btn-primary text-sm py-2 px-6"
        >
          Save Preferences
        </button>
      </div>

      {/* Exchange Rates */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            Exchange Rates
          </h3>
          <button
            onClick={() => {
              setRateInput(JSON.stringify(DEFAULT_EXCHANGE_RATES, null, 2));
              setRateError("");
            }}
            className="text-xs text-slate-dim hover:text-white transition-colors"
          >
            Reset to defaults
          </button>
        </div>
        <p className="text-slate-dim text-sm">
          Edit exchange rates relative to USD. In production, connect to a live
          rates API.
        </p>
        <textarea
          value={rateInput}
          onChange={(e) => setRateInput(e.target.value)}
          className="input-base font-mono text-xs"
          rows={10}
        />
        {rateError && <p className="text-coral-400 text-xs">{rateError}</p>}
        <button
          onClick={handleSaveRates}
          className="btn-primary text-sm py-2 px-6"
        >
          Update Rates
        </button>
      </div>

      {/* Puter Cloud Sync */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">
          Cloud Storage
        </h3>
        {user?.uuid ? (
          <div className="flex items-center gap-3 p-4 bg-emerald-neon/5 border border-emerald-neon/20 rounded-xl">
            <span className="text-2xl">☁️</span>
            <div>
              <p className="text-emerald-neon font-medium text-sm">
                Synced via Puter
              </p>
              <p className="text-slate-dim text-xs mt-0.5">
                Your data is stored in your Puter cloud account and available on
                any device.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 bg-gold-500/5 border border-gold-500/20 rounded-xl">
              <span className="text-2xl">💾</span>
              <div>
                <p className="text-gold-400 font-medium text-sm">
                  Local storage only
                </p>
                <p className="text-slate-dim text-xs mt-0.5">
                  Your data lives only on this device. Sign in with Puter to
                  sync across devices.
                </p>
              </div>
            </div>
            <button
              onClick={() => (window.location.href = "/login")}
              className="btn-ghost text-sm w-full"
            >
              Upgrade to Puter Cloud Sync →
            </button>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="glass-card p-6 space-y-4 border border-coral-500/20">
        <h3 className="font-display text-base font-semibold text-coral-400">
          Danger Zone
        </h3>
        <p className="text-slate-dim text-sm">
          Clear all app data including transactions, budgets, and settings. This
          cannot be undone.
        </p>
        <button
          onClick={handleClearData}
          className="px-6 py-2.5 rounded-xl text-sm bg-coral-500/10 text-coral-400 border border-coral-500/20 hover:bg-coral-500/20 transition-all"
        >
          Clear All Data
        </button>
      </div>
    </div>
  );
}
