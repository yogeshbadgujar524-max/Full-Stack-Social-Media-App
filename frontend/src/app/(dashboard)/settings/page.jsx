
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Globe,
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  Loader2,
  Settings as SettingsIcon,
  BellRing,
  LogOut,
} from "lucide-react";

import {
  getMyProfile,
  updateMySettings,
} from "@/services/userService";

import { useAuth } from "@/context/AuthContext";

const defaultSettings = {
  showOnlineStatus: true,
  allowMessages: true,
  privateAccount: false,
  pushNotifications: true,
  emailNotifications: false,
};

const settingGroups = [
  {
    title: "Privacy",
    description: "Control how other people interact with you.",
    items: [
      {
        key: "showOnlineStatus",
        title: "Show Online Status",
        description: "Allow other users to see when you are online.",
        icon: Globe,
      },
      {
        key: "allowMessages",
        title: "Allow Messages",
        description: "Allow other users to send you messages.",
        icon: MessageCircle,
      },
      {
        key: "privateAccount",
        title: "Private Account",
        description: "Keep your account private.",
        icon: Lock,
      },
    ],
  },
  {
    title: "Notifications",
    description: "Choose how you want to receive notifications.",
    items: [
      {
        key: "pushNotifications",
        title: "Push Notifications",
        description: "Enable push notification preferences.",
        icon: BellRing,
      },
      {
        key: "emailNotifications",
        title: "Email Notifications",
        description: "Enable email notification preferences.",
        icon: Mail,
      },
    ],
  },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  const {
    logout
  } = useAuth();

  // Load saved settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyProfile();

        const user =
          response?.user ||
          response?.data?.user ||
          response?.data ||
          response;

        setSettings({
          ...defaultSettings,
          ...(user?.settings || {}),
        });
      } catch (err) {
        setError(err.message || "Failed to load settings.");
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);


  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Update individual setting
  const handleToggle = async (key) => {
    if (savingKey) return;

    const previousValue = settings[key];
    const newValue = !previousValue;

    setSettings((prev) => ({
      ...prev,
      [key]: newValue,
    }));

    setSavingKey(key);
    setError("");
    setSuccess("");

    try {
      await updateMySettings({
        [key]: newValue,
      });

      setSuccess("Settings saved successfully.");

      setTimeout(() => {
        setSuccess("");
      }, 2500);
    } catch (err) {
      // Rollback if API request fails
      setSettings((prev) => ({
        ...prev,
        [key]: previousValue,
      }));

      setError(err.message || "Unable to update setting.");
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-indigo-500" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 px-4 py-8 md:px-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/feed"
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              Settings
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Manage your account preferences.
            </p>
          </div>

          <div className="ml-auto hidden sm:flex p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <SettingsIcon size={23} />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Settings Groups */}
        <div className="space-y-6">
          {settingGroups.map((group) => (
            <section
              key={group.title}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
            >
              <div className="p-5 md:p-6 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">
                  {group.title}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  {group.description}
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const enabled = settings[item.key];
                  const saving = savingKey === item.key;

                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-5 md:px-6 hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Setting information */}
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="shrink-0 p-3 rounded-xl bg-indigo-50 text-indigo-600">
                          <Icon size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-medium text-sm md:text-base text-slate-800">
                            {item.title}
                          </h3>

                          <p className="text-xs md:text-sm text-slate-500 mt-1">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Toggle switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={item.title}
                        disabled={Boolean(savingKey)}
                        onClick={() => handleToggle(item.key)}
                        className={`
                          relative inline-flex items-center
                          shrink-0 w-12 h-7 rounded-full p-1
                          transition-colors duration-200
                          focus:outline-none focus-visible:ring-2
                          focus-visible:ring-indigo-500
                          focus-visible:ring-offset-2
                          disabled:cursor-not-allowed disabled:opacity-70
                          ${enabled
                            ? "bg-indigo-600"
                            : "bg-slate-300"
                          }
                        `}
                      >
                        <span
                          className={`
                            absolute left-1
                            flex items-center justify-center
                            w-5 h-5 rounded-full bg-white
                            shadow-sm
                            transition-transform duration-200 ease-in-out
                            ${enabled
                              ? "translate-x-5"
                              : "translate-x-0"
                            }
                          `}
                        >
                          {saving && (
                            <Loader2
                              size={13}
                              className="animate-spin text-indigo-600"
                            />
                          )}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Logout Button */}
        <div className="m-4 shrink-0 p-3 rounded-xl bg-indigo-50 text-indigo-600">
          <button
            onClick={handleLogout}
            className="mt-auto w-full flex items-center gap-3 px-4 py-3 rounded-xl text-indigo-600 transition hover:text-red-700"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>

        {/* Footer information */}
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-indigo-50 border border-indigo-100 p-4">
          <ShieldCheck
            size={20}
            className="text-indigo-600 shrink-0 mt-0.5"
          />

          <p className="text-xs text-slate-600 leading-relaxed">
            Your preferences are saved to your account. They will
            remain available when you sign in again on another device.
          </p>
        </div>
      </div>
    </main>
  );
}
