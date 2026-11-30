
"use client";

import Link from "next/link";
import {
    MessageCircle,
    Heart,
    Users,
    Bell,
    Search,
    ArrowRight,
    Globe,
    ShieldCheck,
    Zap,
    UserRound,
    Sparkles,
    Menu,
    X,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

const features = [
    {
        icon: Users,
        title: "Build Connections",
        description:
            "Discover people, follow interesting profiles and build meaningful connections.",
    },
    {
        icon: MessageCircle,
        title: "Real-time Chat",
        description:
            "Stay connected with private messaging and live typing indicators.",
    },
    {
        icon: Bell,
        title: "Stay Updated",
        description:
            "Get notifications when people like, comment on or interact with your posts.",
    },
    {
        icon: ShieldCheck,
        title: "Your Community",
        description:
            "Enjoy a personal space to share your thoughts and connect with others.",
    },
];

const samplePosts = [
    {
        name: "Sarah Johnson",
        username: "@sarahjohnson",
        time: "12 min ago",
        initials: "SJ",
        color: "bg-violet-100 text-violet-700",
        text: "Sometimes the best moments are the simplest ones. Keep creating, keep exploring, and enjoy every little step of the journey! ✨",
        likes: "248",
        comments: "32",
    },
    {
        name: "Alex Morgan",
        username: "@alexmorgan",
        time: "35 min ago",
        initials: "AM",
        color: "bg-amber-100 text-amber-700",
        text: "A new day, a new opportunity to learn something, meet someone and make progress. What's everyone working on today? 🚀",
        likes: "186",
        comments: "21",
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.15,
        },
    },
};

const itemVariants = {
    hidden: {
        opacity: 0,
        y: 25,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
        },
    },
};

export default function HomePage() {
    const { user, loading, isAuthenticated } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const primaryLink = isAuthenticated ? "/feed" : "/register";

    return (
        <main className="min-h-screen overflow-hidden bg-[#fafbff] text-slate-900">

            {/* NAVBAR */}
            <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                            <Users size={22} />
                        </div>

                        <span className="text-xl font-extrabold tracking-tight">
                            Community<span className="text-indigo-600">Connect</span>
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-8 md:flex">
                        <a href="#home" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
                            Home
                        </a>
                        <a href="#features" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
                            Features
                        </a>
                        <a href="#community" className="text-sm font-medium text-slate-600 transition hover:text-indigo-600">
                            Community
                        </a>
                    </nav>

                    <div className="hidden items-center gap-3 md:flex">
                        {!loading && (
                            isAuthenticated ? (
                                <>
                                    <span className="text-sm text-slate-600">
                                        Hi, {user?.name || "there"}
                                    </span>
                                    <Link
                                        href="/feed"
                                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
                                    >
                                        Open Feed
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )
                        )}
                    </div>

                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="border-t border-slate-100 bg-white p-5 md:hidden">
                        <div className="flex flex-col gap-4">
                            <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
                            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
                            <a href="#community" onClick={() => setMobileMenuOpen(false)}>Community</a>

                            {!loading && (
                                isAuthenticated ? (
                                    <Link href="/feed" className="rounded-xl bg-indigo-600 p-3 text-center font-semibold text-white">
                                        Open Feed
                                    </Link>
                                ) : (
                                    <>
                                        <Link href="/login" className="rounded-xl border p-3 text-center font-semibold">
                                            Log in
                                        </Link>
                                        <Link href="/register" className="rounded-xl bg-indigo-600 p-3 text-center font-semibold text-white">
                                            Create Account
                                        </Link>
                                    </>
                                )
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* HERO */}
            <section id="home" className="relative px-5 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-28">
                <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
                <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-purple-200/40 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="max-w-2xl"
                    >
                        <motion.div variants={itemVariants} className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
                            <Sparkles size={16} />
                            Your people. Your stories. Your community.
                        </motion.div>

                        <motion.h1 variants={itemVariants} className="text-5xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                            Connect with people.
                            <span className="mt-2 block text-indigo-600">
                                Share your world.
                            </span>
                        </motion.h1>

                        <motion.p variants={itemVariants} className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                            A place where conversations begin, ideas come alive,
                            and meaningful connections grow. Share your moments
                            and discover a community that inspires you.
                        </motion.p>

                        <motion.div variants={itemVariants} className="mt-9 flex flex-col gap-4 sm:flex-row">
                            <Link
                                href={primaryLink}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700"
                            >
                                {isAuthenticated ? "Explore Your Feed" : "Join Community"}
                                <ArrowRight size={19} />
                            </Link>

                            <a
                                href="#features"
                                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50"
                            >
                                Explore Features
                            </a>
                        </motion.div>

                        <motion.div variants={itemVariants} className="mt-10 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                            <span className="flex items-center gap-2">
                                <ShieldCheck size={17} className="text-green-600" />
                                Personal connections
                            </span>
                            <span className="flex items-center gap-2">
                                <Zap size={17} className="text-amber-500" />
                                Real-time conversations
                            </span>
                        </motion.div>
                    </motion.div>

                    {/* SOCIAL FEED PREVIEW */}
                    <motion.div
                        initial={{ opacity: 0, x: 45 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative mx-auto w-full max-w-xl"
                    >
                        <div className="absolute -left-8 top-20 h-40 w-40 rounded-full bg-purple-300/30 blur-3xl" />
                        <div className="absolute -right-8 bottom-10 h-40 w-40 rounded-full bg-indigo-300/40 blur-3xl" />

                        <div className="relative rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xl shadow-indigo-100/70 sm:p-6">

                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <p className="text-lg font-bold">Community Feed</p>
                                    <p className="text-xs text-slate-500">Discover what's happening</p>
                                </div>
                                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                    <Globe size={21} />
                                </div>
                            </div>

                            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                                    <UserRound size={20} />
                                </div>
                                <div className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-400">
                                    Share something with your community...
                                </div>
                                <div className="rounded-full bg-indigo-600 p-2 text-white">
                                    <ArrowRight size={17} />
                                </div>
                            </div>

                            {samplePosts.map((post, index) => (
                                <motion.article
                                    key={post.username}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 + index * 0.2 }}
                                    className="mb-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm last:mb-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`flex h-11 w-11 items-center justify-center rounded-full font-bold ${post.color}`}>
                                            {post.initials}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-bold">{post.name}</p>
                                            <p className="text-xs text-slate-400">
                                                {post.username} · {post.time}
                                            </p>
                                        </div>
                                        <span className="text-slate-400">•••</span>
                                    </div>

                                    <p className="my-4 text-sm leading-7 text-slate-600">
                                        {post.text}
                                    </p>

                                    <div className="flex items-center gap-6 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <Heart size={16} className="text-rose-500" />
                                            {post.likes} Likes
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <MessageCircle size={16} className="text-indigo-500" />
                                            {post.comments} Comments
                                        </span>
                                    </div>
                                </motion.article>
                            ))}

                            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-indigo-600">
                                Discover more conversations
                                <ArrowRight size={14} />
                            </div>
                        </div>

                        <motion.div
                            animate={{ y: [0, -9, 0] }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="absolute -left-5 top-36 hidden items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl sm:flex"
                        >
                            <div className="rounded-full bg-rose-100 p-2 text-rose-500">
                                <Heart size={17} fill="currentColor" />
                            </div>
                            <div>
                                <p className="text-xs font-bold">New interaction</p>
                                <p className="text-[10px] text-slate-400">Someone liked your post</p>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="border-y border-slate-100 bg-white px-5 py-20 lg:px-8 lg:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto mb-14 max-w-2xl text-center">
                        <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                            Everything in one place
                        </span>
                        <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                            More than just a social network
                        </h2>
                        <p className="mt-4 leading-7 text-slate-500">
                            All the tools you need to share experiences,
                            build relationships and stay connected.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="group rounded-2xl border border-slate-100 bg-[#fafbff] p-7 transition duration-300 hover:-translate-y-2 hover:border-indigo-200 hover:bg-white hover:shadow-xl hover:shadow-indigo-100/60"
                                >
                                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                                        <Icon size={26} />
                                    </div>
                                    <h3 className="text-lg font-bold">{feature.title}</h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-500">
                                        {feature.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* COMMUNITY CTA */}
            <section id="community" className="px-5 py-20 lg:px-8 lg:py-24">
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-indigo-700 px-7 py-16 text-center text-white shadow-2xl shadow-indigo-200 sm:px-14">
                    <div className="absolute -left-20 -top-32 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute -bottom-36 -right-20 h-80 w-80 rounded-full bg-purple-400/20 blur-2xl" />

                    <div className="relative mx-auto max-w-2xl">
                        <Sparkles size={34} className="mx-auto mb-6 text-indigo-200" />

                        <h2 className="text-3xl font-extrabold leading-tight sm:text-5xl">
                            Your next connection starts here.
                        </h2>

                        <p className="mt-5 leading-8 text-indigo-100">
                            Join the community, share your stories and
                            discover conversations that matter.
                        </p>

                        <Link
                            href={primaryLink}
                            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
                        >
                            {isAuthenticated ? "Go to Your Feed" : "Create Your Account"}
                            <ArrowRight size={19} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-slate-200 bg-white px-5 py-8 lg:px-8">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
                    <Link href="/" className="text-lg font-extrabold">
                        Community<span className="text-indigo-600">Connect</span>
                    </Link>
                    <p className="text-center text-sm text-slate-500">
                        © {new Date("2026-01-01").getFullYear()} Community Connect.
                        Built for meaningful connections.
                    </p>

                    <div className="flex gap-5 text-sm text-slate-500">
                        <Link href="/login" className="transition hover:text-indigo-600">
                            Login
                        </Link>
                        <Link href="/register" className="transition hover:text-indigo-600">
                            Register
                        </Link>
                    </div>
                </div>
            </footer>
        </main>
    );
}
