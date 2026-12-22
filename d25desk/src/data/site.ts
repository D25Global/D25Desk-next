export const site = {
  name: "D25Desk",
  tagline: "The macOS Dock, made for Windows.",
  description:
    "Free, open-source macOS dock for Windows 11 and 10 in Rust. 3.1 MB idle RAM, 0% CPU, Genie effect, top menu bar, Spotlight search and AI usage.",
  url: "https://www.d25.live",
  ogImage: "/og-image.png",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  locale: "en_US",
  repository: "https://github.com/D25Global/D25Desk",
  releases: "https://github.com/D25Global/D25Desk/releases",
  download: "https://github.com/D25Global/D25Desk/releases/latest/download/D25Desk-Setup.exe",
  issues: "https://github.com/D25Global/D25Desk/issues",
  // App/previews version; public download links resolve GitHub's published release.
  version: import.meta.env.PUBLIC_APP_VERSION,
  license: "MIT",
  keywords: [
    "macOS dock for Windows",
    "Mac dock for Windows 11",
    "Windows 11 dock",
    "Windows 10 dock",
    "free macOS dock Windows",
    "open source Windows dock",
    "MyDockFinder free alternative",
    "Winstep Nexus alternative",
    "RocketDock alternative Windows 11",
    "Genie minimize effect Windows",
    "macOS menu bar for Windows",
    "Rust Windows desktop enhancement",
  ],
} as const;

export const author = {
  name: "D25Global",
  shortName: "D25Global",
  role: "Open-source development team",
  profile: "https://www.d25.live",
  github: "https://github.com/D25Global",
} as const;

export const organization = {
  name: "D25Global",
  id: "https://www.d25.live/#organization",
  url: "https://www.d25.live",
  github: "https://github.com/D25Global",
  products: "https://www.d25.live/en/products",
  description: "The organization behind open-source D25 projects.",
} as const;
