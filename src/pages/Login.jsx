import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TrendingUp, Cloud, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useStore";

export default function Login() {
  const { signInWithPuter } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePuterSignIn = async () => {
    setLoading(true);
    setError("");
    try {
      await signInWithPuter();
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Sign-in was cancelled or failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian-900 bg-mesh-gradient flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-16">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-500 flex items-center justify-center">
            <TrendingUp size={20} className="text-obsidian-900" />
          </div>
          <span className="font-display text-2xl font-semibold text-white">
            Ledger - Your Financial Dashboard in the Cloud
          </span>
        </div>

        <div>
          <h1 className="font-display text-5xl font-bold text-white leading-tight mb-6">
            Your global
            <br />
            <span className="text-gold-400">finances,</span>
            <br />
            simplified.
          </h1>
          <p className="text-slate-light text-lg leading-relaxed max-w-md">
            Track expenses, manage budgets, and visualize your financial health
            across multiple currencies — synced to the cloud via Puter.
          </p>

          <div className="mt-10 space-y-4">
            {[
              {
                icon: "☁️",
                text: "Cloud sync via Puter — access from any device",
              },
              { icon: "🌍", text: "Multi-currency with real-time conversion" },
              { icon: "📊", text: "Beautiful reports & spending insights" },
              {
                icon: "🔒",
                text: "Your data, your account — no vendor lock-in",
              },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <span className="text-xl">{f.icon}</span>
                <span className="text-slate-light">{f.text}</span>
              </div>
            ))}
          </div>

          <div className="mt-10 flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl w-fit">
            <Cloud size={16} className="text-gold-400" />
            <span className="text-slate-light text-sm">
              Powered by{" "}
              <span className="text-white font-medium">Puter.js</span> —
              serverless cloud storage
            </span>
          </div>
        </div>

        <p className="text-slate-dim text-sm">
          © 2026 Ledger · Manage your global finances with ease and confidence
        </p>
      </div>

      {/* Right — sign in panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gold-500 flex items-center justify-center">
              <TrendingUp size={16} className="text-obsidian-900" />
            </div>
            <span className="font-display text-xl font-semibold text-white">
              Ledger - Your Financial Dashboard in the Cloud
            </span>
          </div>

          <div className="glass-card p-8 border border-white/10">
            <h2 className="font-display text-2xl font-semibold text-white mb-2">
              Welcome to Ledger - Your Financial Dashboard in the Cloud
            </h2>
            <p className="text-slate-dim text-sm mb-8">
              Sign in with your Puter account to access your financial dashboard
              from any device.
            </p>

            {/* Puter Sign-In */}
            <button
              onClick={handlePuterSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-xl
                         bg-gradient-to-r from-gold-500 to-gold-400 text-obsidian-900
                         font-semibold font-body hover:from-gold-400 hover:to-gold-300
                         transition-all duration-200 hover:shadow-gold active:scale-95
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Cloud size={20} />
              )}
              {loading ? "Opening Puter…" : "Continue with Puter"}
            </button>

            {error && (
              <p className="text-coral-400 text-xs text-center mt-4 bg-coral-400/10 border border-coral-400/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            {/* Info box */}
            <div className="mt-6 bg-obsidian-900/60 border border-white/5 rounded-xl px-4 py-4 space-y-2">
              <p className="text-slate-light text-xs font-medium">
                What is Puter?
              </p>
              <p className="text-slate-dim text-xs leading-relaxed">
                Puter is a free cloud platform that handles your authentication
                and storage securely. Your expense data is saved to your Puter
                account | sign in on any device and it's all there.
              </p>
              <a
                href="https://puter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold-400 text-xs hover:text-gold-300 transition-colors inline-block mt-1"
              >
                Learn more about Puter →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
