
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Search,
  MessageCircle,
  Bell,
  UserRound,
  LogOut,
  Users,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

const navigation = [
  { label: "Feed", href: "/feed", icon: Home },
  { label: "Search", href: "/search", icon: Search },
  { label: "Messages", href: "/messages", icon: MessageCircle },
  { label: "Notifications", href: "/notifications", icon: Bell },
];

export default function MainLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const {
    user,
    loading,
    isAuthenticated,
    logout,
  } = useAuth();

  // Always call hooks before conditional returns.
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Wait until authentication checking finishes.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f7fb]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm text-slate-500">
            Restoring your session...
          </p>
        </div>
      </div>
    );
  }

  // Do not render protected content while redirecting.
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-slate-200">
        <div className="max-w-[1500px] mx-auto h-full px-4 lg:px-8 flex items-center justify-between">
          <Link href="/feed" className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl">
              <Users size={21} />
            </div>
            <span className="text-lg font-bold text-slate-900">
              Community Connect
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "Community Member"}
              </p>
              <p className="text-xs text-slate-500">
                @{user?.username || "user"}
              </p>
            </div>

            <Link href={`/profile/${user?.username || ""}`}>
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            </Link>

          </div>
        </div>
      </header>

      <div className="max-w-[1500px] mx-auto flex pt-16">
        <aside className="hidden md:flex fixed top-16 bottom-0 w-64 p-5 flex-col bg-white border-r border-slate-200">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-3">
            Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${active
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  <Icon size={20} />
                  {item.label}
                </Link>
              );
            })}

            <Link
              href={`/profile/${user?.username || ""}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${pathname.startsWith("/profile")
                ? "bg-indigo-50 text-indigo-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50"
                }`}
            >
              <UserRound size={20} />
              My Profile
            </Link>
          </nav>

          <button
            onClick={handleLogout}
            className="mt-auto w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition"
          >
            <LogOut size={20} />
            Logout
          </button>
        </aside>

        <main className="w-full md:ml-64 min-h-[calc(100vh-64px)] px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 px-2 py-2 flex justify-around">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${active
                ? "text-indigo-600 font-semibold"
                : "text-slate-500"
                }`}
            >
              <Icon size={21} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
