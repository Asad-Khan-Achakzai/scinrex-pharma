import {
  Activity,
  Baby,
  Bone,
  Brain,
  Droplets,
  HeartPulse,
  Leaf,
  Pill,
  ShieldCheck,
  Sparkles,
  Sun,
  Venus,
  type LucideIcon,
} from 'lucide-react';

import type { CategoryIcon as CategoryIconName } from '@/lib/content/schemas';

/** The icons a category may use (content/categories.json, field "icon"). */
const icons: Record<CategoryIconName, LucideIcon> = {
  pill: Pill,
  'heart-pulse': HeartPulse,
  sparkles: Sparkles,
  'shield-check': ShieldCheck,
  leaf: Leaf,
  sun: Sun,
  brain: Brain,
  baby: Baby,
  bone: Bone,
  activity: Activity,
  droplets: Droplets,
  venus: Venus,
};

export function CategoryIcon({ name, className }: { name: CategoryIconName; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className} aria-hidden="true" strokeWidth={1.75} />;
}
