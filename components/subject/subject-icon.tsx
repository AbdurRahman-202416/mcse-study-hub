import {
  Braces,
  ClipboardCheck,
  Cloud,
  Database,
  GitBranch,
  Globe,
  Lock,
  Network,
  Pickaxe,
  Radio,
  Server,
  ShieldCheck,
  Smartphone,
  SquareKanban,
  Terminal,
  Wifi,
  type LucideIcon,
} from "lucide-react";

/** meta.json `icon` values → Lucide components (avoids bundling all icons). */
const ICONS: Record<string, LucideIcon> = {
  Braces,
  ClipboardCheck,
  Cloud,
  Database,
  GitBranch,
  Globe,
  Lock,
  Network,
  Pickaxe,
  Radio,
  Server,
  ShieldCheck,
  Smartphone,
  SquareKanban,
  Terminal,
  Wifi,
};

export function SubjectIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICONS[name] ?? Network;
  return <Icon className={className} aria-hidden />;
}
