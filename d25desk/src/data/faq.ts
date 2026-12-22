export interface FaqItem {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export const homeFaqs: FaqItem[] = [
  {
    question: "What is D25Desk?",
    answer:
      "D25Desk is a free, MIT open-source macOS dock for Windows 11 and Windows 10 written in native Rust and Win32. It replaces the Windows taskbar with a translucent glass dock featuring hover magnification, Genie minimize animations, an optional top menu bar, Dynamic Island media controls, Spotlight-style search (Win+S, replacing Windows Search while Spotlight is active), and AI quota indicators.",
    link: { label: "Explore all features", href: "/features" },
  },
  {
    question: "How does D25Desk compare to MyDockFinder, Winstep Nexus, and RocketDock?",
    answer:
      "Unlike MyDockFinder (paid closed-source on Steam), Winstep Nexus (freemium closed-source), or RocketDock (discontinued since 2008), D25Desk is 100% free, MIT open source, and actively built in Rust for modern Windows 11 and 10. It uses roughly 3.1 MB of memory and 0% CPU at idle, requires no admin rights, and includes a top menu bar and Spotlight-style search built in.",
    link: { label: "Read the full comparison", href: "/compare" },
  },
  {
    question: "Does D25Desk slow down Windows or affect gaming FPS?",
    answer:
      "No. D25Desk is a native Win32 and DirectComposition executable rather than an Electron app, using about 3.1 MB of RAM and 0% CPU while idle with no background polling timers. When you open a fullscreen game or video, D25Desk automatically hides itself so it never interferes with frame rate or input.",
  },
  {
    question: "Is D25Desk safe and reversible? What happens to my Windows taskbar?",
    answer:
      "D25Desk is completely reversible and never patches Windows system files or registry shell keys. It hides the native Windows taskbar while running and restores it immediately when you quit or uninstall. A tiny guardian process also watches the dock and automatically brings the taskbar back if the dock ever stops.",
  },
  {
    question: "Does D25Desk support Windows 10, Windows 11, and multiple monitors?",
    answer:
      "Yes. D25Desk supports 64-bit Windows 10 (version 1903 or later) and Windows 11 across single and multi-monitor setups. You can place the dock on your primary display, a specific monitor, follow your active display, or mirror it across all screens, and filter open apps per display.",
  },
  {
    question: "What macOS features are included besides the Dock?",
    answer:
      "Beyond the glass Dock and Genie minimize effect, D25Desk includes an optional macOS-style top menu bar, a Dynamic Island with music playback controls and a real-time audio visualizer, Spotlight-style search via Win+S (replacing Windows Search while Spotlight is active), pinned folder stacks, Liquid Glass themes, weather and clock widgets, and AI usage tracking for Claude Code, Codex, Gemini CLI, OpenCode Go, and Antigravity.",
    link: { label: "See the complete feature list", href: "/features" },
  },
  {
    question: "Why does Windows SmartScreen show a warning on the installer?",
    answer:
      "Windows SmartScreen warns on newly released open-source executables until a production code-signing certificate builds reputation. D25Desk is built publicly on GitHub Actions from MIT source code and is integrating SignPath Foundation code signing; click More info → Run anyway, or build directly from source.",
    link: { label: "Read the code signing policy", href: "/code-signing-policy" },
  },
  {
    question: "Does D25Desk collect telemetry or send personal data?",
    answer:
      "No. D25Desk has no user accounts, analytics, or telemetry servers. D25Desk does not check for updates automatically; release downloads are user-initiated. Optional network features such as Open-Meteo weather forecasts, wallpaper downloads, and direct AI provider quota checks go straight from your PC to each service and can be controlled in Settings.",
    link: { label: "Read the privacy policy", href: "/privacy" },
  },
];

export function buildFaqSchema(items: readonly FaqItem[], pageUrl: string): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
