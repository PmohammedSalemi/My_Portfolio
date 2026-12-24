import {
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
  GitBranch,
  Cloud,
  Box,
  BarChart3,
  FileSpreadsheet,
  Bot,
  Rocket,
  Shield,
  Server,
  Layout,
  PenTool,
  MonitorSmartphone,
  Braces,
  Workflow,
  Figma,
  FileCode2,
  Blocks,
  Flame,
  LineChart,
  Compass,
  Megaphone,
  Briefcase,
  Target,
  Brain,
  Image as ImageIcon,
} from "lucide-react";

export const TOOL_ICON_MAP = {
  code2: { label: "Code", Icon: Code2 },
  braces: { label: "Braces", Icon: Braces },
  filecode2: { label: "File Code", Icon: FileCode2 },
  terminal: { label: "Terminal", Icon: Terminal },
  cpu: { label: "CPU", Icon: Cpu },
  database: { label: "Database", Icon: Database },
  server: { label: "Server", Icon: Server },
  cloud: { label: "Cloud", Icon: Cloud },
  globe: { label: "Globe / Web", Icon: Globe },
  smartphone: { label: "Mobile", Icon: Smartphone },
  monitor: { label: "Responsive", Icon: MonitorSmartphone },
  layout: { label: "Layout / UI", Icon: Layout },
  layers: { label: "Layers", Icon: Layers },
  blocks: { label: "Blocks", Icon: Blocks },
  box: { label: "Package / Box", Icon: Box },
  figma: { label: "Design / Figma", Icon: Figma },
  palette: { label: "Palette", Icon: Palette },
  pentool: { label: "Pen Tool", Icon: PenTool },
  image: { label: "Graphics", Icon: ImageIcon },
  sparkles: { label: "AI Sparkles", Icon: Sparkles },
  bot: { label: "AI Bot", Icon: Bot },
  brain: { label: "AI Brain", Icon: Brain },
  zap: { label: "Fast / Zap", Icon: Zap },
  flame: { label: "Firebase / Hot", Icon: Flame },
  gitbranch: { label: "Git", Icon: GitBranch },
  workflow: { label: "Workflow", Icon: Workflow },
  barchart: { label: "Bar Chart / BI", Icon: BarChart3 },
  linechart: { label: "Analytics", Icon: LineChart },
  spreadsheet: { label: "Excel / Sheet", Icon: FileSpreadsheet },
  rocket: { label: "Launch / Rocket", Icon: Rocket },
  shield: { label: "Security", Icon: Shield },
  wrench: { label: "Tool / Wrench", Icon: Wrench },
  compass: { label: "Strategy", Icon: Compass },
  megaphone: { label: "Marketing", Icon: Megaphone },
  briefcase: { label: "Business", Icon: Briefcase },
  target: { label: "Goals", Icon: Target },
};

export const TOOL_ICON_KEYS = Object.keys(TOOL_ICON_MAP);

export function getToolIconComponent(iconName) {
  return TOOL_ICON_MAP[iconName]?.Icon || Code2;
}

export function getToolName(tool, lang = "ar") {
  if (!tool) return "";
  if (typeof tool.name === "string") return tool.name;
  return tool.name?.[lang] || tool.name?.en || tool.name?.ar || "";
}

export function getLocalizedText(val, lang = "ar") {
  if (val == null) return "";
  if (typeof val === "string") return val;
  return val[lang] || val.ar || val.en || "";
}

export function isPureLatinText(text) {
  return typeof text === "string" && /^[\x00-\x7F\s&()+.,/#:_-]+$/.test(text.trim());
}
