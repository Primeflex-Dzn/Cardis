export interface CssVarToken {
  name: string;
  cssVar: `--${string}`;
  value: string;
  role: string;
  source: string;
}

export interface TypographyToken {
  name: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
  letterSpacing: string;
  role: string;
  source: string;
}

export interface IconInventoryItem {
  id: string;
  phosphorName: string;
  weight: "regular" | "bold" | "fill";
  sizeToken: "icon-sm" | "icon-md";
  colorToken: string;
  usage: string;
  source: string;
  confidence: "confirmed" | "high";
}

export const colorTokens: CssVarToken[] = [
  {
    name: "canvas",
    cssVar: "--canvas",
    value: "#F5F5F5",
    role: "App window background behind floating white panels",
    source: "Screen 01 - Edit card - Information (root)",
  },
  {
    name: "surface-subtle",
    cssVar: "--surface-subtle",
    value: "#FAFAFA",
    role: "Main workspace container surface",
    source: "Screen 01 / Main workspace frame",
  },
  {
    name: "surface",
    cssVar: "--surface",
    value: "#FFFFFF",
    role: "Elevated panel, input, chip, and active segment surface",
    source: "Sidebar, Edit panel, Preview panel, Inputs, What's new? chip",
  },
  {
    name: "surface-muted",
    cssVar: "--surface-muted",
    value: "#F8F8F8",
    role: "Active sidebar nav pill, active panel tab pill, segmented track",
    source: "Get Started nav item, Information tab, Front/Back track",
  },
  {
    name: "secondary",
    cssVar: "--secondary",
    value: "#F1F1F1",
    role: "Secondary button and icon button fill (merged #F3F3F3 edit icon)",
    source: "Change card button; Top bar pencil icon button (#F3F3F3)",
  },
  {
    name: "surface-disabled",
    cssVar: "--surface-disabled",
    value: "#E3E3E3",
    role: "Disabled button fill and unchecked switch track",
    source: "Save and continue disabled button",
  },
  {
    name: "border",
    cssVar: "--border",
    value: "#EDEDED",
    role: "Input border and sidebar divider stroke",
    source: "Text Input border, Sidebar divider Line 9",
  },
  {
    name: "border-subtle",
    cssVar: "--border-subtle",
    value: "rgba(0, 0, 0, 0.05)",
    role: "Subtle inner outline on active segmented tab",
    source: "Back segmented tab outline",
  },
  {
    name: "text",
    cssVar: "--text",
    value: "#1A1A1A",
    role: "Primary UI text and active/nav icons (merged #171717 nav labels)",
    source: "Wordmark, nav items, headings, Change card, Back tab, What's new?",
  },
  {
    name: "text-muted",
    cssVar: "--text-muted",
    value: "#616161",
    role: "Labels, inactive tabs, captions, muted icons (merged #606060, #5B5B5B)",
    source: "Field labels, QR code tab, info note, email (#606060), Colors/Upload (#5B5B5B)",
  },
  {
    name: "primary",
    cssVar: "--primary",
    value: "#1A1A1A",
    role: "Primary dark action button fill",
    source: "Download button",
  },
  {
    name: "primary-foreground",
    cssVar: "--primary-foreground",
    value: "#FFFFFF",
    role: "Text and icon color on primary dark buttons",
    source: "Download button text and CaretDown icon",
  },
  {
    name: "brand-accent",
    cssVar: "--brand-accent",
    value: "#FE38FD",
    role: "Brand magenta accent for active switches, Get pro, and New card badge",
    source: "Switches (on), New card icon tile, Get pro badge",
  },
  {
    name: "brand-accent-soft",
    cssVar: "--brand-accent-soft",
    value: "#FFE5FF",
    role: "Soft tinted badge background for section icons",
    source: "Edit card PenNib icon badge",
  },
  {
    name: "brand-accent-foreground",
    cssVar: "--brand-accent-foreground",
    value: "#470640",
    role: "High-contrast plum foreground on brand-accent and brand-accent-soft",
    source: "New card Plus icon, Edit card PenNib icon",
  },
  {
    name: "avatar-bg",
    cssVar: "--avatar-bg",
    value: "#E3B8FF",
    role: "User avatar fallback fill",
    source: "Sidebar footer user avatar",
  },
  {
    name: "danger",
    cssVar: "--danger",
    value: "#DC2626",
    role: "Destructive action and error state (fallback — not yet in Paper)",
    source: "System fallback for shadcn destructive mapping",
  },
];

export const typographyTokens: TypographyToken[] = [
  {
    name: "promo",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: "20px",
    letterSpacing: "-0.2px",
    role: "Promotional CTA text",
    source: "Top bar Get pro label",
  },
  {
    name: "ui-md",
    fontFamily: "Inter",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "20px",
    letterSpacing: "-0.2px",
    role: "Panel headings, panel tabs, primary/secondary/disabled buttons",
    source: "Edit card, Information/Colors/Upload/QR code, Download, Change card, Save and continue",
  },
  {
    name: "ui-sm-medium",
    fontFamily: "Inter",
    fontSize: "13px",
    fontWeight: 500,
    lineHeight: "20px",
    letterSpacing: "-0.2px",
    role: "Highlighted nav item, segmented tabs, top bar chip",
    source: "New card, Get Started, Front/Back tabs, What's new?",
  },
  {
    name: "ui-sm",
    fontFamily: "Inter",
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "-0.2px",
    role: "Default sidebar nav items, saved card list items, top bar card title",
    source: "Templates, My Cards, saved card rows, Top bar card name",
  },
  {
    name: "profile-name",
    fontFamily: "Inter",
    fontSize: "13px",
    fontWeight: 500,
    lineHeight: "16px",
    letterSpacing: "-0.2px",
    role: "Compact user display name",
    source: "Sidebar footer Agoro Oluwasegun",
  },
  {
    name: "field-label",
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 400,
    lineHeight: "16px",
    letterSpacing: "0px",
    role: "Form input labels",
    source: "Full Name, Job Title, Business Name, Phone Number, Email address",
  },
  {
    name: "caption",
    fontFamily: "Inter",
    fontSize: "12px",
    fontWeight: 400,
    lineHeight: "16px",
    letterSpacing: "-0.2px",
    role: "Helper text, card dimensions info note, secondary profile line",
    source: "Card size info note, sidebar footer email",
  },
];

export const spacingTokens: CssVarToken[] = [
  {
    name: "space-0-5",
    cssVar: "--space-0-5",
    value: "2px",
    role: "Segmented control container padding, profile line gap, Get pro gap",
    source: "Front/Back track padding, profile text gap",
  },
  {
    name: "space-1",
    cssVar: "--space-1",
    value: "4px",
    role: "Panel tab gap, saved-cards list gap, card icon horizontal padding",
    source: "Panel tabs gap, saved card rows gap",
  },
  {
    name: "space-1-5",
    cssVar: "--space-1-5",
    value: "6px",
    role: "Nav item vertical padding, chip icon gap, segmented tab padding-y",
    source: "Nav items py, What's new? gap, Front/Back py",
  },
  {
    name: "space-2",
    cssVar: "--space-2",
    value: "8px",
    role: "Panel gap, field label-to-input gap, button icon gap, nav group gap",
    source: "Workspace gap, form field gap, button gap, button py",
  },
  {
    name: "space-2-5",
    cssVar: "--space-2-5",
    value: "10px",
    role: "Nav item horizontal padding",
    source: "Sidebar nav item px",
  },
  {
    name: "space-3",
    cssVar: "--space-3",
    value: "12px",
    role: "Input padding, panel header vertical gap, nav icon-to-label gap",
    source: "Text Input padding, nav item gap, chip px",
  },
  {
    name: "space-3-5",
    cssVar: "--space-3-5",
    value: "14px",
    role: "Segmented tab horizontal padding",
    source: "Front/Back tab px",
  },
  {
    name: "space-4",
    cssVar: "--space-4",
    value: "16px",
    role: "Panel padding, form field stack gap, button horizontal padding, pill px",
    source: "Edit/Preview/Sidebar panel padding, button px, Information tab px",
  },
  {
    name: "space-5",
    cssVar: "--space-5",
    value: "20px",
    role: "Sidebar horizontal padding",
    source: "Sidebar paddingInline",
  },
  {
    name: "space-6",
    cssVar: "--space-6",
    value: "24px",
    role: "Sidebar header-to-nav gap",
    source: "Sidebar top container gap",
  },
  {
    name: "space-8",
    cssVar: "--space-8",
    value: "32px",
    role: "Top bar actions gap, nav-to-saved-cards section gap",
    source: "Top bar right cluster gap, sidebar section gap",
  },
  {
    name: "space-10",
    cssVar: "--space-10",
    value: "40px",
    role: "Edit panel form-to-footer gap, preview card-to-actions gap",
    source: "Edit panel outer gap, preview actions stack gap",
  },
];

export const radiusTokens: CssVarToken[] = [
  {
    name: "radius-xs",
    cssVar: "--radius-xs",
    value: "4px",
    role: "Small icon badges, edit icon button, saved-card color squares",
    source: "New card badge, Edit card badge, pencil icon btn, card color squares",
  },
  {
    name: "radius-sm",
    cssVar: "--radius-sm",
    value: "6px",
    role: "Active segmented tab and top bar chip",
    source: "Back segmented tab, What's new? chip",
  },
  {
    name: "radius-md",
    cssVar: "--radius-md",
    value: "8px",
    role: "Standard buttons, sidebar nav items, segmented track, card preview",
    source: "Download, Change card, Save and continue, Nav items, Front/Back track",
  },
  {
    name: "radius-lg",
    cssVar: "--radius-lg",
    value: "12px",
    role: "Text inputs and textareas",
    source: "Text Input",
  },
  {
    name: "radius-xl",
    cssVar: "--radius-xl",
    value: "16px",
    role: "Main floating panels and workspace surface",
    source: "Sidebar, Workspace, Edit panel, Preview panel",
  },
  {
    name: "radius-pill",
    cssVar: "--radius-pill",
    value: "9999px",
    role: "Panel tab pills, switches, circular user avatar",
    source: "Information/Colors/Upload/QR code tabs, Switch, User avatar",
  },
];

export const shadowTokens: CssVarToken[] = [
  {
    name: "shadow-input",
    cssVar: "--shadow-input",
    value: "0px 2px 4px -1px rgba(0, 0, 0, 0.03)",
    role: "Subtle depth under form inputs",
    source: "Text Input (#00000008 0px 2px 4px -1px)",
  },
  {
    name: "shadow-segment",
    cssVar: "--shadow-segment",
    value:
      "0px 5px 13px -5px rgba(0, 0, 0, 0.05), 0px 2px 4px -1px rgba(0, 0, 0, 0.02)",
    role: "Elevation for active Front/Back segmented control tab",
    source: "Back segmented tab boxShadow",
  },
  {
    name: "shadow-switch-thumb",
    cssVar: "--shadow-switch-thumb",
    value:
      "0px 1.74px 0.58px rgba(0, 0, 0, 0.06), 0px 1.74px 4.65px rgba(0, 0, 0, 0.15)",
    role: "Elevation for Switch toggle knob",
    source: "Switch SVG feDropShadow filter",
  },
];

export const borderTokens: CssVarToken[] = [
  {
    name: "border-width",
    cssVar: "--border-width",
    value: "1px",
    role: "Input border and divider thickness",
    source: "Text Input borderWidth, Line 9 stroke",
  },
  {
    name: "border-swatch-width",
    cssVar: "--border-swatch-width",
    value: "2px",
    role: "Saved card color indicator square border width",
    source: "Sidebar saved-card 16x16 color square",
  },
];

export const layoutTokens: CssVarToken[] = [
  {
    name: "sidebar-width",
    cssVar: "--sidebar-width",
    value: "240px",
    role: "Left navigation sidebar width",
    source: "Sidebar frame (240x704)",
  },
  {
    name: "edit-panel-width",
    cssVar: "--edit-panel-width",
    value: "400px",
    role: "Center editor panel width",
    source: "Edit panel frame (400x632)",
  },
  {
    name: "preview-panel-width",
    cssVar: "--preview-panel-width",
    value: "752px",
    role: "Right card preview panel width at 1440px viewport",
    source: "Preview panel frame (752x632)",
  },
  {
    name: "topbar-height",
    cssVar: "--topbar-height",
    value: "32px",
    role: "Workspace top bar height",
    source: "Top bar frame (1160x32)",
  },
  {
    name: "panel-padding",
    cssVar: "--panel-padding",
    value: "16px",
    role: "Default inner padding of editor and preview panels",
    source: "Edit panel & Preview panel padding",
  },
  {
    name: "region-gap",
    cssVar: "--region-gap",
    value: "8px",
    role: "Outer frame gap and gap between Edit and Preview panels",
    source: "Editor frame inset / panel row gap",
  },
  {
    name: "topbar-gap",
    cssVar: "--topbar-gap",
    value: "16px",
    role: "Vertical gap between top bar and editor panels",
    source: "Main workspace column gap",
  },
];

export const iconTokens: CssVarToken[] = [
  {
    name: "icon-sm",
    cssVar: "--icon-sm",
    value: "14px",
    role: "Compact icons inside 24px badges and dropdown triggers",
    source: "Plus, PencilSimpleLine, PenNib, CaretDown (14x14)",
  },
  {
    name: "icon-md",
    cssVar: "--icon-md",
    value: "16px",
    role: "Standard UI icons across nav, tabs, buttons, chips, and info notes",
    source: "Lightning, Stack, CreditCard, SketchLogo, Fire, Question, Tabs, Info",
  },
];

export const iconDefaultWeight = "bold" as const;

export const iconInventory: IconInventoryItem[] = [
  {
    id: "plus",
    phosphorName: "Plus",
    weight: "bold",
    sizeToken: "icon-sm",
    colorToken: "brand-accent-foreground",
    usage: "Sidebar 'New card' badge",
    source: "Plus (a4S)",
    confidence: "confirmed",
  },
  {
    id: "lightning",
    phosphorName: "Lightning",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text",
    usage: "Sidebar 'Get Started' nav item",
    source: "Lightning (a4Y)",
    confidence: "confirmed",
  },
  {
    id: "stack",
    phosphorName: "Stack",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text",
    usage: "Sidebar 'Templates' nav item",
    source: "Stack (a53)",
    confidence: "confirmed",
  },
  {
    id: "credit-card",
    phosphorName: "CreditCard",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text",
    usage: "Sidebar 'My Cards' nav item",
    source: "CreditCard (a58)",
    confidence: "confirmed",
  },
  {
    id: "pencil-simple-line",
    phosphorName: "PencilSimpleLine",
    weight: "bold",
    sizeToken: "icon-sm",
    colorToken: "text-muted",
    usage: "Top bar edit card title icon button",
    source: "PencilSimpleLine (a66)",
    confidence: "confirmed",
  },
  {
    id: "sketch-logo",
    phosphorName: "SketchLogo",
    weight: "regular",
    sizeToken: "icon-md",
    colorToken: "brand-accent",
    usage: "Top bar 'Get pro' promo badge",
    source: "SketchLogo (a6A)",
    confidence: "confirmed",
  },
  {
    id: "fire",
    phosphorName: "Fire",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "brand-accent",
    usage: "Top bar 'What's new?' chip",
    source: "Fire (a6F)",
    confidence: "confirmed",
  },
  {
    id: "pen-nib",
    phosphorName: "PenNib",
    weight: "fill",
    sizeToken: "icon-sm",
    colorToken: "brand-accent-foreground",
    usage: "Edit panel 'Edit card' header badge",
    source: "PenNib (a6Q)",
    confidence: "confirmed",
  },
  {
    id: "question",
    phosphorName: "Question",
    weight: "regular",
    sizeToken: "icon-md",
    colorToken: "text-muted",
    usage: "Edit panel help trigger",
    source: "Question (a6T)",
    confidence: "confirmed",
  },
  {
    id: "address-book",
    phosphorName: "AddressBook",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text",
    usage: "Panel tab 'Information'",
    source: "AddressBook (a6Y)",
    confidence: "confirmed",
  },
  {
    id: "paint-brush",
    phosphorName: "PaintBrush",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text-muted",
    usage: "Panel tab 'Colors'",
    source: "PaintBrush (a73)",
    confidence: "confirmed",
  },
  {
    id: "image",
    phosphorName: "Image",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text-muted",
    usage: "Panel tab 'Upload'",
    source: "Image (a78)",
    confidence: "confirmed",
  },
  {
    id: "qr-code",
    phosphorName: "QrCode",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text-muted",
    usage: "Panel tab 'QR code'",
    source: "QrCode (a7D)",
    confidence: "confirmed",
  },
  {
    id: "cloud-slash",
    phosphorName: "CloudSlash",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text-muted",
    usage: "Disabled 'Save and continue' button",
    source: "CloudSlash (a8I)",
    confidence: "confirmed",
  },
  {
    id: "caret-down",
    phosphorName: "CaretDown",
    weight: "bold",
    sizeToken: "icon-sm",
    colorToken: "primary-foreground",
    usage: "'Download' dropdown button",
    source: "CaretDown (a8X)",
    confidence: "confirmed",
  },
  {
    id: "arrows-counter-clockwise",
    phosphorName: "ArrowsCounterClockwise",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text",
    usage: "'Change card' secondary button",
    source: "ArrowsCounterClockwise (a9X)",
    confidence: "confirmed",
  },
  {
    id: "info",
    phosphorName: "Info",
    weight: "bold",
    sizeToken: "icon-md",
    colorToken: "text-muted",
    usage: "Preview card size info note",
    source: "Info (aA2)",
    confidence: "confirmed",
  },
];

export const allCssVarTokens: CssVarToken[] = [
  ...colorTokens,
  ...spacingTokens,
  ...radiusTokens,
  ...shadowTokens,
  ...borderTokens,
  ...layoutTokens,
  ...iconTokens,
];
