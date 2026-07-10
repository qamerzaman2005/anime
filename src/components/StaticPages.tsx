'use client';

import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Shield, Eye, Database, Lock, Mail, MessageCircle, AtSign, Send, Loader2, Film, Server, Clock, Zap, Code2, Palette, DatabaseIcon, Cpu, Globe, Layers, Hexagon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

/* ───────────────────── shared pieces ───────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.45, ease: 'easeOut' },
  }),
};

function HeroSection({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="relative h-40 overflow-hidden flex items-center justify-center noise-bg">
      {/* gradient orbs */}
      <div className="absolute top-[-40%] left-[-10%] w-64 h-64 rounded-full bg-violet-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-50%] right-[-5%] w-56 h-56 rounded-full bg-pink-600/20 blur-[100px] pointer-events-none" />
      <div className="relative z-10 text-center px-4">
        <motion.h1
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold gradient-text mb-2"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="text-sm md:text-base text-muted-foreground max-w-lg mx-auto"
        >
          {subtitle}
        </motion.p>
      </div>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <motion.h2
      variants={fadeUp}
      viewport={{ once: true, margin: '-40px' }}
      initial="hidden"
      whileInView="visible"
      custom={0}
      className="flex items-center gap-3 text-xl md:text-2xl font-bold mb-4"
    >
      <span className="w-1 h-7 rounded-full bg-gradient-to-b from-violet-500 to-pink-500 shrink-0" />
      {children}
    </motion.h2>
  );
}

function GlassSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      variants={fadeUp}
      viewport={{ once: true, margin: '-40px' }}
      initial="hidden"
      whileInView="visible"
      className={`glass-card p-5 md:p-7 mb-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function GradientBullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-muted-foreground leading-relaxed">
      <span className="mt-2 w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 shrink-0" />
      <span>{children}</span>
    </li>
  );
}

function UpdatedBadge() {
  return (
    <Badge variant="outline" className="mb-6 border-violet-500/30 text-violet-400 text-xs gap-1.5">
      <Clock className="w-3 h-3" /> Last updated: January 2025
    </Badge>
  );
}

/* ───────────────────── Terms of Service ───────────────────── */

export function TermsPage() {
  const { goBack } = useRouter();

  const sections = [
    {
      num: '1', title: 'Acceptance of Terms',
      content: `By accessing and using AniVerse, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.`,
      highlight: null,
    },
    {
      num: '2', title: 'Description of Service',
      content: `AniVerse is an anime streaming platform that provides users with access to anime content through embedded video sources. We act as an indexing service and do not host any video content directly.`,
      highlight: 'We do not host any video content directly.',
    },
    {
      num: '3', title: 'User Accounts',
      content: `You are responsible for maintaining the confidentiality of your account credentials. You agree to provide accurate information and to update it as necessary.`,
      highlight: 'responsible for maintaining the confidentiality of your account credentials',
    },
    {
      num: '4', title: 'User Conduct',
      items: [
        'Do not redistribute, download, or sell any content accessed through AniVerse',
        'Do not attempt to compromise the security or integrity of the site',
        'Do not use automated systems, bots, or scrapers to access the service',
        'Do not engage in any activity that is harmful to other users or the platform',
        'Do not impersonate other users or attempt to gain unauthorized access to accounts',
      ],
      highlight: null,
    },
    {
      num: '5', title: 'Content Ownership',
      content: `All anime content is sourced from third-party providers. AniVerse does not claim ownership of any anime content displayed on the platform. All rights belong to their respective creators and licensors.`,
      highlight: null,
    },
    {
      num: '6', title: 'Disclaimer of Warranties',
      content: `The service is provided "as is" without warranties of any kind, either express or implied. We do not guarantee uninterrupted access or the availability of any specific content.`,
      highlight: 'provided "as is" without warranties of any kind',
    },
    {
      num: '7', title: 'Limitation of Liability',
      content: `AniVerse shall not be liable for any indirect, incidental, special, or consequential damages resulting from the use or inability to use the service.`,
      highlight: null,
    },
    {
      num: '8', title: 'Contact',
      content: `If you have questions about these terms, please reach out through our Contact page or email us at contact@aniverse.com.`,
      highlight: null,
    },
  ];

  return (
    <div className="min-h-screen">
      <HeroSection title="Terms of Service" subtitle="Please read these terms carefully before using AniVerse" />
      <div className="max-w-4xl mx-auto px-4 pb-16">
        <div className="-mt-4 mb-6">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={goBack}>
            ← Back
          </Button>
        </div>
        <UpdatedBadge />
        {sections.map((s, idx) => (
          <GlassSection key={s.num}>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-3">
              <span className="text-xs font-bold bg-gradient-to-r from-violet-500 to-pink-500 text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0">
                {s.num}
              </span>
              <span className="gradient-text">{s.title}</span>
            </h3>
            {s.items ? (
              <ul className="space-y-2">
                {s.items.map((item, i) => (
                  <GradientBullet key={i}>{item}</GradientBullet>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground leading-relaxed">
                {s.highlight ? (
                  <>
                    {s.content.split(s.highlight)[0]}
                    <span className="text-primary font-medium bg-primary/10 px-1 rounded">{s.highlight}</span>
                    {s.content.split(s.highlight)[1]}
                  </>
                ) : (
                  s.content
                )}
              </p>
            )}
          </GlassSection>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────── Privacy Policy ───────────────────── */

const privacyIconCards = [
  { icon: Eye, title: 'Usage Data', desc: 'Pages visited, features used, time spent, and interaction patterns are collected to improve the platform.', color: 'from-violet-500 to-purple-600' },
  { icon: Database, title: 'Personal Info', desc: 'Email, username, and profile preferences that you provide during registration.', color: 'from-emerald-500 to-teal-600' },
  { icon: Shield, title: 'Security Data', desc: 'IP address and device information used solely for security and spam prevention.', color: 'from-amber-500 to-orange-600' },
  { icon: Lock, title: 'Watch History', desc: 'Your viewing progress, episode history, and watchlist data stored locally for personalization.', color: 'from-rose-500 to-pink-600' },
];

export function PrivacyPage() {
  const { goBack } = useRouter();

  return (
    <div className="min-h-screen">
      <HeroSection title="Privacy Policy" subtitle="How we collect, use, and protect your data" />
      <div className="max-w-4xl mx-auto px-4 pb-16">
        <div className="-mt-4 mb-6">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={goBack}>
            ← Back
          </Button>
        </div>
        <UpdatedBadge />

        {/* Data collection icon cards */}
        <SectionHeading>Data We Collect</SectionHeading>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {privacyIconCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                variants={fadeUp}
                viewport={{ once: true, margin: '-40px' }}
                initial="hidden"
                whileInView="visible"
                custom={i}
                className="glass-card p-5 hover-lift"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h4 className="font-semibold text-sm mb-1">{card.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
              </motion.div>
            );
          })}
        </div>

        <SectionHeading>How We Use Your Information</SectionHeading>
        <GlassSection>
          <ul className="space-y-2">
            <GradientBullet>Provide, maintain, and improve our streaming service</GradientBullet>
            <GradientBullet>Personalize your experience with tailored anime recommendations</GradientBullet>
            <GradientBullet>Send notifications about new episodes, trending anime, and platform updates</GradientBullet>
            <GradientBullet>Analyze usage patterns to enhance the platform&apos;s features and performance</GradientBullet>
            <GradientBullet>Ensure the security and integrity of the platform</GradientBullet>
          </ul>
        </GlassSection>

        <SectionHeading>Cookies &amp; Local Storage</SectionHeading>
        <GlassSection>
          <p className="text-muted-foreground leading-relaxed mb-3">
            We use cookies and similar technologies to maintain your session, remember your preferences, and analyze site traffic. Essential cookies are required for authentication and core functionality.
          </p>
          <ul className="space-y-2">
            <GradientBullet><span className="text-foreground font-medium">Essential:</span> Authentication tokens, session management, theme preferences</GradientBullet>
            <GradientBullet><span className="text-foreground font-medium">Analytics:</span> Anonymous page views, feature usage, error tracking</GradientBullet>
            <GradientBullet><span className="text-foreground font-medium">Preferences:</span> Default video quality, autoplay settings, language selection</GradientBullet>
          </ul>
        </GlassSection>

        <SectionHeading>Your Rights</SectionHeading>
        <GlassSection className="border-violet-500/20">
          <div className="flex items-start gap-3 mb-4">
            <Shield className="w-5 h-5 text-violet-400 mt-0.5 shrink-0" />
            <p className="text-muted-foreground leading-relaxed">
              You have full control over your data. We respect your privacy and comply with GDPR regulations.
            </p>
          </div>
          <ul className="space-y-2">
            <GradientBullet><span className="text-primary font-medium">Access:</span> Request a copy of all personal data we hold about you</GradientBullet>
            <GradientBullet><span className="text-primary font-medium">Deletion:</span> Request permanent deletion of your account and all associated data</GradientBullet>
            <GradientBullet><span className="text-primary font-medium">Export:</span> Download your watchlist, history, and profile data as JSON</GradientBullet>
            <GradientBullet><span className="text-primary font-medium">Correction:</span> Update or correct any inaccurate personal information</GradientBullet>
            <GradientBullet><span className="text-primary font-medium">Opt-out:</span> Disable analytics tracking and non-essential cookies</GradientBullet>
          </ul>
        </GlassSection>

        <SectionHeading>Data Deletion</SectionHeading>
        <GlassSection>
          <p className="text-muted-foreground leading-relaxed">
            You can request deletion of your account and associated data at any time by contacting our support team. Upon deletion, all personal information, watch history, comments, and watchlist data will be permanently removed from our systems within 30 days.
          </p>
        </GlassSection>
      </div>
    </div>
  );
}

/* ───────────────────── About Page ───────────────────── */

const aboutStats = [
  { label: 'Anime Titles', value: '12+', icon: Film, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
  { label: 'Episodes', value: '60+', icon: Layers, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
  { label: 'Video Servers', value: '3', icon: Server, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
  { label: 'Uptime', value: '24/7', icon: Zap, gradient: 'from-rose-500 to-pink-600', shadow: 'shadow-rose-500/20' },
];

const timelineItems = [
  { date: '2024 Q4', title: 'Project Inception', desc: 'AniVerse was born from a passion for anime and modern web technology.' },
  { date: '2025 Q1', title: 'Core Platform Launch', desc: 'Full streaming, watchlist, comments, and community features went live.' },
  { date: '2025 Q2', title: 'Feature Expansion', desc: 'Added schedule, genres, achievements, leaderboard, and enhanced discovery.' },
  { date: 'Future', title: 'Continuing to Evolve', desc: 'AI-powered recommendations, social features, and more anime on the way.' },
];

const techBadges = [
  { name: 'Next.js 16', color: 'bg-violet-500/15 text-violet-400 border-violet-500/30' },
  { name: 'TypeScript', color: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
  { name: 'Tailwind CSS 4', color: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' },
  { name: 'Prisma ORM', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { name: 'SQLite', color: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  { name: 'shadcn/ui', color: 'bg-pink-500/15 text-pink-400 border-pink-500/30' },
  { name: 'Framer Motion', color: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  { name: 'Zustand', color: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  { name: 'Jikan API v4', color: 'bg-teal-500/15 text-teal-400 border-teal-500/30' },
  { name: 'Lucide Icons', color: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30' },
];

export function AboutPage() {
  const { goBack } = useRouter();

  return (
    <div className="min-h-screen">
      <HeroSection title="About AniVerse" subtitle="Your ultimate destination for anime streaming" />
      <div className="max-w-4xl mx-auto px-4 pb-16">
        <div className="-mt-4 mb-6">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={goBack}>
            ← Back
          </Button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {aboutStats.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                variants={fadeUp}
                viewport={{ once: true }}
                initial="hidden"
                whileInView="visible"
                custom={i}
                className={`glass-card p-4 text-center hover-lift ${s.shadow} shadow-lg`}
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mx-auto mb-3 shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold gradient-text">{s.value}</p>
                <p className="text-xs text-muted-foreground font-medium mt-1">{s.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Mission Statement */}
        <SectionHeading>Our Mission</SectionHeading>
        <GlassSection className="!border-violet-500/25 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-violet-600/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="relative">
            <p className="text-muted-foreground leading-relaxed text-base">
              To make anime <span className="gradient-text font-semibold">accessible to everyone</span> with a premium viewing experience. We believe every fan deserves a great platform to discover and watch their favorite anime — with beautiful design, blazing performance, and a vibrant community.
            </p>
          </div>
        </GlassSection>

        {/* Our Story - Timeline */}
        <SectionHeading>Our Story</SectionHeading>
        <div className="relative pl-8 mb-10">
          {/* vertical line */}
          <div className="absolute left-3 top-2 bottom-2 w-px bg-gradient-to-b from-violet-500/60 via-pink-500/40 to-transparent" />
          {timelineItems.map((item, i) => (
            <motion.div
              key={item.date}
              variants={fadeUp}
              viewport={{ once: true, margin: '-40px' }}
              initial="hidden"
              whileInView="visible"
              custom={i}
              className="relative mb-6 last:mb-0"
            >
              {/* dot on the line */}
              <div className="absolute left-[-21px] top-1.5 w-3 h-3 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 ring-4 ring-background" />
              <div className="glass-card p-4">
                <Badge variant="outline" className="text-[10px] border-violet-500/30 text-violet-400 mb-2">{item.date}</Badge>
                <h4 className="font-semibold text-sm mb-1">{item.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Features */}
        <SectionHeading>Platform Features</SectionHeading>
        <GlassSection>
          <ul className="space-y-2">
            <GradientBullet>Multi-server video playback with automatic fallback</GradientBullet>
            <GradientBullet>Intelligent watch tracking and progress saving</GradientBullet>
            <GradientBullet>Personalized recommendations and anime discovery</GradientBullet>
            <GradientBullet>Community features with comments, reviews, and activity feed</GradientBullet>
            <GradientBullet>Dark cyberpunk interface with glassmorphism design</GradientBullet>
            <GradientBullet>Responsive design for all devices — mobile, tablet, and desktop</GradientBullet>
            <GradientBullet>Keyboard shortcuts for power users</GradientBullet>
            <GradientBullet>MyAnimeList data integration via Jikan API v4</GradientBullet>
          </ul>
        </GlassSection>

        {/* Technology Stack */}
        <SectionHeading>Technology Stack</SectionHeading>
        <GlassSection>
          <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
            Built with cutting-edge web technology to deliver a fast, beautiful, and reliable experience.
          </p>
          <div className="flex flex-wrap gap-2">
            {techBadges.map((b, i) => (
              <motion.span
                key={b.name}
                variants={fadeUp}
                viewport={{ once: true }}
                initial="hidden"
                whileInView="visible"
                custom={i}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${b.color}`}
              >
                <Hexagon className="w-3 h-3" />
                {b.name}
              </motion.span>
            ))}
          </div>
        </GlassSection>

        {/* Data Source */}
        <SectionHeading>Data Source</SectionHeading>
        <GlassSection>
          <p className="text-muted-foreground leading-relaxed">
            Anime metadata is sourced from <span className="gradient-text font-medium">MyAnimeList</span> via the Jikan API v4. We attribute all anime data to MyAnimeList and its contributors. Video content is provided through third-party embedding sources.
          </p>
        </GlassSection>
      </div>
    </div>
  );
}

/* ───────────────────── Contact Page ───────────────────── */

const contactInfoCards = [
  { icon: Mail, label: 'Email', value: 'contact@aniverse.com', color: 'from-violet-500 to-purple-600' },
  { icon: MessageCircle, label: 'Discord', value: 'Join our community server', color: 'from-emerald-500 to-teal-600' },
  { icon: AtSign, label: 'Twitter / X', value: '@AniVerse', color: 'from-amber-500 to-orange-600' },
];

export function ContactPage() {
  const { goBack } = useRouter();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    // simulate send
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    setForm({ name: '', email: '', subject: '', message: '' });
    toast.success("Message sent! We'll get back to you soon.");
  };

  const inputCls = 'w-full rounded-lg border border-border bg-surface-2/80 backdrop-blur-sm px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/50 transition-all';

  return (
    <div className="min-h-screen">
      <HeroSection title="Contact Us" subtitle="Have a question, suggestion, or found a bug? We'd love to hear from you!" />
      <div className="max-w-4xl mx-auto px-4 pb-16">
        <div className="-mt-4 mb-6">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={goBack}>
            ← Back
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <motion.div
            variants={fadeUp}
            viewport={{ once: true }}
            initial="hidden"
            whileInView="visible"
            custom={0}
            className="lg:col-span-2"
          >
            <div className="glass-card p-6 md:p-8">
              <h3 className="text-lg font-semibold mb-5 flex items-center gap-2">
                <Send className="w-5 h-5 text-violet-400" />
                Send a Message
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="What's this about?"
                    value={form.subject}
                    onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Message</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Tell us more..."
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className={`${inputCls} resize-none min-h-[120px]`}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={sending}
                  className="btn-gradient bg-gradient-to-r from-violet-600 to-pink-600 text-white w-full sm:w-auto min-w-[140px]"
                >
                  {sending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</> : <><Send className="w-4 h-4 mr-2" /> Send Message</>}
                </Button>
              </form>
            </div>
          </motion.div>

          {/* Contact Info Cards */}
          <div className="space-y-4">
            {contactInfoCards.map((c, i) => {
              const Icon = c.icon;
              return (
                <motion.div
                  key={c.label}
                  variants={fadeUp}
                  viewport={{ once: true }}
                  initial="hidden"
                  whileInView="visible"
                  custom={i + 1}
                  className="glass-card p-4 hover-lift cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center shadow-lg shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground font-medium">{c.label}</p>
                      <p className="text-sm font-medium truncate">{c.value}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Report issues note */}
            <motion.div
              variants={fadeUp}
              viewport={{ once: true }}
              initial="hidden"
              whileInView="visible"
              custom={4}
              className="glass-card p-4 border-violet-500/20"
            >
              <h4 className="text-sm font-semibold mb-2">Report Issues</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Found a broken video link? Use the report feature on the watch page or contact us directly. We&apos;ll fix it as soon as possible.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              viewport={{ once: true }}
              initial="hidden"
              whileInView="visible"
              custom={5}
              className="glass-card p-4 border-amber-500/20"
            >
              <h4 className="text-sm font-semibold mb-2">Business Inquiries</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                For partnership, licensing, or advertising inquiries, please contact <span className="text-amber-400 font-medium">business@aniverse.com</span>.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}