'use client';

import { useState } from 'react';
import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Check,
  CircleCheck,
  X,
  Crown,
  Sparkles,
  Zap,
  Star,
  Shield,
  Monitor,
  Tv,
  Smartphone,
  Download,
  Users,
  Cast,
  HelpCircle,
  MessageCircle,
  CreditCard,
  ArrowRightLeft,
  GraduationCap,
  Palette,
  Award,
  Code,
  Headphones,
  FlaskConical,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── Plan data ─── */
type PlanKey = 'free' | 'premium' | 'ultimate';

interface Plan {
  name: string;
  key: PlanKey;
  monthlyPrice: number;
  yearlyPrice: number;
  periodMonthly: string;
  periodYearly: string;
  icon: React.ReactNode;
  color: string;
  borderColor: string;
  features: { text: string; included: boolean }[];
  cta: string;
  popular: boolean;
  disabled: boolean;
  description: string;
}

const plans: Plan[] = [
  {
    name: 'Free',
    key: 'free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    periodMonthly: 'forever',
    periodYearly: 'forever',
    icon: <Zap className="w-6 h-6" />,
    color: 'text-muted-foreground',
    borderColor: 'border-border',
    features: [
      { text: 'Access to all anime', included: true },
      { text: '720p streaming quality', included: true },
      { text: 'Limited to 1 device', included: true },
      { text: 'Contains ads', included: true },
      { text: 'Basic watchlist', included: true },
      { text: 'Comment & rate anime', included: true },
    ],
    cta: 'Current Plan',
    popular: false,
    disabled: true,
    description: 'Get started with basic features',
  },
  {
    name: 'Premium',
    key: 'premium',
    monthlyPrice: 4.99,
    yearlyPrice: 3.99,
    periodMonthly: '/month',
    periodYearly: '/mo',
    icon: <Star className="w-6 h-6" />,
    color: 'text-yellow-400',
    borderColor: 'border-yellow-500/30',
    features: [
      { text: 'Access to all anime', included: true },
      { text: '1080p Full HD quality', included: true },
      { text: 'Up to 3 devices', included: true },
      { text: 'Ad-free experience', included: true },
      { text: 'Advanced watchlist & tracking', included: true },
      { text: 'Priority server access', included: true },
      { text: 'Download for offline (coming soon)', included: true },
      { text: 'Early access to new episodes', included: true },
    ],
    cta: 'Start Free Trial',
    popular: true,
    disabled: false,
    description: '7-day free trial included',
  },
  {
    name: 'Ultimate',
    key: 'ultimate',
    monthlyPrice: 9.99,
    yearlyPrice: 7.99,
    periodMonthly: '/month',
    periodYearly: '/mo',
    icon: <Crown className="w-6 h-6" />,
    color: 'text-primary',
    borderColor: 'border-primary/30',
    features: [
      { text: 'Everything in Premium', included: true },
      { text: '4K Ultra HD (coming soon)', included: true },
      { text: 'Unlimited devices', included: true },
      { text: 'Ad-free experience', included: true },
      { text: 'Custom profile themes', included: true },
      { text: 'Exclusive badges & perks', included: true },
      { text: 'API access for developers', included: true },
      { text: 'Priority support', included: true },
      { text: 'Beta features access', included: true },
    ],
    cta: 'Go Ultimate',
    popular: false,
    disabled: false,
    description: 'For the ultimate anime fan',
  },
];

/* ─── FAQ data with icons ─── */
const faqs = [
  { q: 'Can I cancel my subscription anytime?', a: 'Yes! You can cancel your subscription at any time. You will continue to have access until the end of your billing period.', icon: <ArrowRightLeft className="w-4 h-4" /> },
  { q: 'Is there a free trial for Premium?', a: 'Yes, Premium comes with a 7-day free trial. No credit card required to start.', icon: <Sparkles className="w-4 h-4" /> },
  { q: 'What payment methods do you accept?', a: 'We accept credit/debit cards, PayPal, and cryptocurrency payments.', icon: <CreditCard className="w-4 h-4" /> },
  { q: 'Can I switch between plans?', a: 'Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect at your next billing cycle.', icon: <ArrowRightLeft className="w-4 h-4" /> },
  { q: 'Do you offer student discounts?', a: 'Yes! Students with a valid .edu email address get 50% off Premium. Contact support to verify.', icon: <GraduationCap className="w-4 h-4" /> },
];

/* ─── Comparison table data ─── */
interface ComparisonRow {
  feature: string;
  icon: React.ReactNode;
  free: string | boolean;
  premium: string | boolean;
  ultimate: string | boolean;
}

const comparisonRows: ComparisonRow[] = [
  { feature: 'Video Quality', icon: <Monitor className="w-4 h-4" />, free: '720p', premium: '1080p HD', ultimate: '4K UHD' },
  { feature: 'Simultaneous Streams', icon: <Cast className="w-4 h-4" />, free: 1, premium: 3, ultimate: 'Unlimited' },
  { feature: 'Ads', icon: <Shield className="w-4 h-4" />, free: 'Yes', premium: false, ultimate: false },
  { feature: 'Offline Downloads', icon: <Download className="w-4 h-4" />, free: false, premium: true, ultimate: true },
  { feature: 'Early Episode Access', icon: <Smartphone className="w-4 h-4" />, free: false, premium: true, ultimate: true },
  { feature: 'Custom Profile Themes', icon: <Palette className="w-4 h-4" />, free: false, premium: false, ultimate: true },
  { feature: 'Exclusive Badges & Perks', icon: <Award className="w-4 h-4" />, free: false, premium: false, ultimate: true },
  { feature: 'Developer API Access', icon: <Code className="w-4 h-4" />, free: false, premium: false, ultimate: true },
  { feature: 'Priority Support', icon: <Headphones className="w-4 h-4" />, free: false, premium: false, ultimate: true },
  { feature: 'Beta Features', icon: <FlaskConical className="w-4 h-4" />, free: false, premium: false, ultimate: true },
];

/* ─── Animated price component ─── */
function AnimatedPrice({ value, prefix = '$', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={value}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="counter-animate"
      >
        {value === 0 ? '$0' : `${prefix}${value.toFixed(2)}`}
        {suffix}
      </motion.span>
    </AnimatePresence>
  );
}

/* ─── Cell renderer for comparison table ─── */
function ComparisonCell({ value, highlight }: { value: string | boolean; highlight: boolean }) {
  if (value === true) {
    return (
      <TableCell className={`text-center py-3 px-3 ${highlight ? 'bg-primary/5' : ''}`}>
        <CircleCheck className="w-5 h-5 text-emerald-400 mx-auto" />
      </TableCell>
    );
  }
  if (value === false) {
    return (
      <TableCell className={`text-center py-3 px-3 ${highlight ? 'bg-primary/5' : ''}`}>
        <X className="w-5 h-5 text-muted-foreground/50 mx-auto" />
      </TableCell>
    );
  }
  return (
    <TableCell className={`text-center py-3 px-3 text-sm ${highlight ? 'bg-primary/5 text-foreground' : 'text-muted-foreground'}`}>
      {value as string}
    </TableCell>
  );
}

export default function PricingPage() {
  const { navigate } = useRouter();
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="min-h-screen pt-20 pb-12">
      {/* Header */}
      <div className="relative overflow-hidden mb-12">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative max-w-4xl mx-auto px-4 pt-8 text-center"
        >
          <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">
            <Sparkles className="w-3 h-3 mr-1" /> Choose Your Plan
          </Badge>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Unlock the Full <span className="text-gradient-animate">AniVerse</span> Experience
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Choose the plan that fits your anime lifestyle. Upgrade anytime, cancel anytime.
          </p>
        </motion.div>
      </div>

      {/* Monthly / Yearly Toggle */}
      <div className="max-w-6xl mx-auto px-4 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-center gap-3"
        >
          <span className={`text-sm font-medium transition-colors ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
            Monthly
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isYearly}
            onClick={() => setIsYearly(!isYearly)}
            className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            style={{ background: isYearly ? 'linear-gradient(135deg, var(--neon-purple), var(--neon-pink))' : 'var(--surface-3)' }}
          >
            <motion.span
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-md"
              style={{ marginLeft: isYearly ? '22px' : '2px' }}
            />
          </button>
          <span className={`text-sm font-medium transition-colors ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
            Yearly
          </span>
          {isYearly && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-xs font-semibold ml-1">
                -20%
              </Badge>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Glow line divider */}
      <div className="max-w-4xl mx-auto px-4 mb-10">
        <div className="glow-line" />
      </div>

      {/* Plans Grid */}
      <div className="max-w-6xl mx-auto px-4 mb-20">
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {plans.map((plan, i) => {
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const period = isYearly ? plan.periodYearly : plan.periodMonthly;

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
              >
                <Card
                  className={`
                    relative h-full transition-all
                    card-3d-tilt glass-shine
                    ${plan.popular
                      ? 'md:scale-105 shimmer-border'
                      : plan.disabled
                        ? 'glass-card opacity-80'
                        : 'glass-card'
                    }
                  `}
                >
                  {/* Most Popular badge — on the popular (Premium) card */}
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <Badge className="bg-gradient-to-r from-primary to-pink-500 text-white border-0 shadow-lg shadow-primary/25 text-xs font-semibold px-3">
                        <Crown className="w-3 h-3 mr-1" />
                        Most Popular
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="pb-4">
                    <div className={`flex items-center gap-2 mb-2 ${plan.color}`}>
                      <span className="icon-bounce">{plan.icon}</span>
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold">
                        <AnimatedPrice value={price} />
                      </span>
                      <span className="text-muted-foreground text-sm">{period}</span>
                    </div>
                    <CardDescription className="text-xs">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {plan.features.map((f) => (
                        <div key={f.text} className="flex items-start gap-2">
                          {f.included ? (
                            <CircleCheck className={`w-4 h-4 mt-0.5 shrink-0 ${plan.popular ? 'text-emerald-400' : 'text-emerald-400/80'}`} />
                          ) : (
                            <X className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground/40" />
                          )}
                          <span className={`text-sm ${f.included ? '' : 'text-muted-foreground/50'}`}>{f.text}</span>
                        </div>
                      ))}
                    </div>
                    <Button
                      className={`w-full mt-4 ${plan.popular
                        ? 'bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white shadow-lg shadow-primary/25'
                        : plan.disabled
                          ? 'bg-surface-3 text-muted-foreground cursor-default'
                          : 'border-primary/50 hover:bg-primary/10'
                      }`}
                      variant={plan.disabled || plan.popular ? 'default' : 'outline'}
                      disabled={plan.disabled}
                      onClick={() => !plan.disabled && navigate({ page: 'register' })}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Features comparison section */}
      <div className="max-w-4xl mx-auto px-4 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl font-bold mb-2">Why Go Premium?</h2>
          <p className="text-muted-foreground">Enhance your anime watching experience</p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-fade-in">
          {[
            { icon: <Shield className="w-6 h-6 text-primary" />, title: 'Ad-Free', desc: 'Zero interruptions while watching' },
            { icon: <Monitor className="w-6 h-6 text-pink-500" />, title: 'HD Quality', desc: 'Stream in crystal clear 1080p' },
            { icon: <Tv className="w-6 h-6 text-cyan-400" />, title: 'Multi-Device', desc: 'Watch on up to 3 devices at once' },
            { icon: <Smartphone className="w-6 h-6 text-yellow-400" />, title: 'Early Access', desc: 'Watch new episodes before anyone' },
          ].map((f) => (
            <motion.div
              key={f.title}
              className="glass-card p-5 text-center glass-card-hover magnetic-hover"
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center">
                {f.icon}
              </div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Glow line divider */}
      <div className="max-w-4xl mx-auto px-4 mb-20">
        <div className="glow-line" />
      </div>

      {/* Comparison Table */}
      <div className="max-w-5xl mx-auto px-4 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl font-bold mb-2">
            <span className="gradient-text-secondary">Feature Comparison</span>
          </h2>
          <p className="text-muted-foreground">See exactly what you get with each plan</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card p-4 md:p-6 overflow-x-auto max-h-[520px] overflow-y-auto rounded-xl"
          style={{ scrollbarWidth: 'thin' }}
        >
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground font-medium text-sm min-w-[180px]">Feature</TableHead>
                <TableHead className="text-center text-muted-foreground font-medium text-sm min-w-[100px]">
                  <div className="flex flex-col items-center gap-1">
                    <Zap className="w-4 h-4 text-muted-foreground" />
                    <span>Free</span>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-sm min-w-[100px] bg-primary/5">
                  <div className="flex flex-col items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-foreground">Premium</span>
                  </div>
                </TableHead>
                <TableHead className="text-center text-muted-foreground font-medium text-sm min-w-[100px]">
                  <div className="flex flex-col items-center gap-1">
                    <Crown className="w-4 h-4 text-primary" />
                    <span>Ultimate</span>
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comparisonRows.map((row) => (
                <TableRow key={row.feature} className="border-border hover:bg-muted/20">
                  <TableCell className="font-medium text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{row.icon}</span>
                      {row.feature}
                    </div>
                  </TableCell>
                  <ComparisonCell value={row.free} highlight={false} />
                  <ComparisonCell value={row.premium} highlight={true} />
                  <ComparisonCell value={row.ultimate} highlight={false} />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </motion.div>
      </div>

      {/* Glow line divider */}
      <div className="max-w-4xl mx-auto px-4 mb-16">
        <div className="glow-line" />
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl font-bold mb-2">Frequently Asked Questions</h2>
          <p className="text-muted-foreground text-sm">Everything you need to know</p>
        </motion.div>
        <div className="space-y-3 stagger-fade-in">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              className="glass-card p-4 group cursor-default magnetic-hover"
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
                  {faq.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-sm mb-1.5 group-hover:text-primary transition-colors">
                    {faq.q}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{faq.a}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}