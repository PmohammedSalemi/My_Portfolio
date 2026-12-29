"use client";

import { useState, useRef } from "react";
import { Github, Linkedin, Instagram, Mail, MessageCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

// Clean custom inline SVGs for X and Snapchat
function XIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function SnapchatIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.206 2c1.825 0 3.748.94 4.788 2.665.654 1.084.742 2.418.702 3.553l-.022.583c.357.122.742.067 1.028-.022.29-.09.616-.044.828.187.213.23.226.6.03.85-.285.36-.88.58-1.392.712-.118.03-.165.116-.153.204.048.348.273.844.696 1.404.518.685 1.158 1.242 1.855 1.54.37.158.613.505.545.887-.074.42-.443.736-.923.86-.422.11-.88.182-1.267.358-.178.08-.298.268-.335.464-.068.362-.236.685-.626.824-.425.15-.957.088-1.503.095-.598.007-1.196.156-1.758.545-.582.404-1.24.906-2.286.906h-.292c-1.046 0-1.704-.502-2.286-.906-.562-.39-1.16-.538-1.758-.545-.546-.007-1.078.055-1.503-.095-.39-.139-.558-.462-.626-.824-.037-.196-.157-.383-.335-.464-.387-.176-.845-.248-1.267-.358-.48-.124-.849-.44-.923-.86-.068-.382.175-.729.545-.887.697-.298 1.337-.855 1.855-1.54.423-.56.648-1.056.696-1.404.012-.088-.035-.174-.153-.204-.512-.132-1.107-.352-1.392-.712-.196-.25-.183-.62.03-.85.212-.23.538-.277.828-.187.286.09.67.144 1.028.022l-.022-.583c-.04-1.135.048-2.469.702-3.553C8.458 2.94 10.381 2 12.206 2z" />
    </svg>
  );
}

const PLATFORM_META = {
  github: {
    label: "GitHub",
    icon: Github,
    color: "#F5F2EE",
    activeTextColor: "#0A1E5A",
    glow: "0 0 24px rgba(0, 0, 0, 0.9), 0 0 14px rgba(245, 242, 238, 0.45)",
    bgActive: "#F5F2EE",
    rippleColor: "rgba(245, 242, 238,0.5)",
  },
  linkedin: {
    label: "LinkedIn",
    icon: Linkedin,
    color: "#0A66C2",
    activeTextColor: "#F5F2EE",
    glow: "0 0 24px rgba(10, 102, 194, 0.72)",
    bgActive: "#0A66C2",
    rippleColor: "rgba(10,102,194,0.65)",
  },
  instagram: {
    label: "Instagram",
    icon: Instagram,
    color: "#E1306C",
    activeTextColor: "#F5F2EE",
    glow: "0 0 24px rgba(225, 48, 108, 0.65), 0 0 16px rgba(131, 58, 180, 0.55)",
    bgActive: "linear-gradient(135deg,#833AB4,#E1306C,#F77737)",
    rippleColor: "rgba(225,48,108,0.65)",
  },
  x: {
    label: "X",
    icon: XIcon,
    color: "#F5F2EE",
    activeTextColor: "#F5F2EE",
    glow: "0 0 22px rgba(245, 242, 238, 0.65)",
    bgActive: "#0A1E5A",
    rippleColor: "rgba(245, 242, 238,0.6)",
  },
  snapchat: {
    label: "Snapchat",
    icon: SnapchatIcon,
    color: "#FFFC00",
    activeTextColor: "#0A1E5A",
    glow: "0 0 22px rgba(255, 252, 0, 0.65)",
    bgActive: "#FFFC00",
    rippleColor: "rgba(255,252,0,0.6)",
  },
  whatsapp: {
    label: "WhatsApp",
    icon: MessageCircle,
    color: "#25D366",
    activeTextColor: "#F5F2EE",
    glow: "0 0 24px rgba(37, 211, 102, 0.7)",
    bgActive: "#25D366",
    rippleColor: "rgba(37,211,102,0.65)",
  },
  email: {
    label: "Email",
    icon: Mail,
    color: "#EA4335",
    activeTextColor: "#F5F2EE",
    glow: "0 0 24px rgba(234, 67, 53, 0.68)",
    bgActive: "#EA4335",
    rippleColor: "rgba(234,67,53,0.7)",
  },
};

export default function SocialIconButton({
  platform,
  size = "md",
  showLabel = false,
  className = "",
}) {
  const { data, t, showToast } = useApp();
  const { personalInfo } = data;
  const [hovered, setHovered] = useState(false);
  const [flashed, setFlashed] = useState(false);
  const [ripple, setRipple] = useState(null);
  const [tooltip, setTooltip] = useState("");
  const btnRef = useRef(null);

  const meta = PLATFORM_META[platform];
  const social = personalInfo.socials[platform];
  if (!meta || !social) return null;

  const Icon = meta.icon;
  const sizeClass =
    size === "lg" ? "h-12 w-12" : size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const iconSize =
    size === "lg" ? "h-5 w-5" : size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]";

  const isDirectExternalLink =
    platform !== "email" && !social.isPlaceholder && social.url;

  const triggerRippleAndFeedback = (e) => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      setRipple({
        id: Date.now(),
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }

    // Subtle tactile vibration on supported devices
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(20);
    }

    setFlashed(true);
    window.setTimeout(() => setFlashed(false), 320);

    const msg = t.socialTooltips[platform] || meta.label;
    setTooltip(msg);
    window.setTimeout(() => setTooltip(""), 1900);
    return msg;
  };

  const triggerClick = async (e) => {
    if (isDirectExternalLink && platform === "linkedin") {
      const msg = triggerRippleAndFeedback(e);
      showToast(msg, "info", 1800);
      return;
    }

    e.preventDefault();
    const msg = triggerRippleAndFeedback(e);

    if (platform === "email") {
      try {
        await navigator.clipboard.writeText(personalInfo.email);
      } catch {
        // Clipboard fallback
      }
      showToast(t.socialTooltips.email, "success");
      return;
    }

    if (social.isPlaceholder) {
      showToast(`${msg} (${t.socialTooltips.placeholderNote})`, "info", 3200);
      return;
    }

    showToast(msg, "info", 1800);
    window.setTimeout(() => {
      window.open(social.url, "_blank", "noopener,noreferrer");
    }, 260);
  };

  const commonClassName = `relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-xl border transition-all duration-300 ${
    showLabel ? "px-4 py-2.5" : sizeClass
  } ${
    hovered
      ? "-translate-y-1.5 scale-105 border-soft/30 text-ink"
      : "border-soft/20 bg-white/80 text-soft dark:bg-page/75 dark:text-soft"
  }`;

  const commonStyle = {
    boxShadow: hovered ? meta.glow : undefined,
    background: flashed || hovered ? meta.bgActive : undefined,
    color: hovered || flashed ? meta.activeTextColor : meta.color,
  };

  const innerContent = (
    <>
      {ripple ? (
        <span
          key={ripple.id}
          className="ripple-dot"
          style={{
            left: ripple.x - 16,
            top: ripple.y - 16,
            width: 32,
            height: 32,
            backgroundColor: meta.rippleColor,
          }}
        />
      ) : null}

      <Icon className={`${iconSize} relative z-10 shrink-0 transition-transform duration-300`} />
      {showLabel ? (
        <span className="relative z-10 text-sm font-medium">{meta.label}</span>
      ) : null}
    </>
  );

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      {/* Dynamic click tooltip */}
      {tooltip ? (
        <div
          role="status"
          className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-40 max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate whitespace-nowrap rounded-lg border border-accent/40 bg-page/95 px-3 py-1.5 text-xs font-medium text-ink shadow-xl animate-zoom-in"
        >
          {tooltip}
        </div>
      ) : null}

      {isDirectExternalLink && platform === "linkedin" ? (
        <a
          ref={btnRef}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={triggerClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={meta.label}
          title={social.handle || meta.label}
          className={commonClassName}
          style={commonStyle}
        >
          {innerContent}
        </a>
      ) : (
        <button
          ref={btnRef}
          type="button"
          onClick={triggerClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={meta.label}
          title={social.handle || meta.label}
          className={commonClassName}
          style={commonStyle}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}
