import {
  Bot,
  Radar,
  Users,
  Briefcase,
  Building2,
  ClipboardList,
  Globe,
  Home,
  ListOrdered,
  Scale,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { AppPath } from "@/lib/nav";

export const navIcons: Record<AppPath, LucideIcon> = {
  "/": Home,
  "/control-center": Bot,
  "/platform": Sparkles,
  "/websites": Globe,
  "/growth": TrendingUp,
  "/lead-generation": Users,
  "/stormscope": Radar,
  "/automation": Bot,
  "/industries": Building2,
  "/contact": ClipboardList,
  "/work": Briefcase,
  "/process": ListOrdered,
  "/compare": Scale,
};
