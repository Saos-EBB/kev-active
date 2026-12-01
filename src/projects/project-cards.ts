// Types of the project cards, cut verbatim from kev.dev's src/projects/project-cards.ts
// (the card renderer itself is not part of this repo; only the types are used).

export interface ProjectLink {
  label: string;
  href?: string;
}

// A widget is mounted lazily: `mount` is only called the first time the
// card is expanded, so heavy code (renderer canvas, CheerpJ) is never
// loaded on page view. Typically `(el) => import("./widgets/x").then(m => m.mount(el))`.
// It may return a cleanup function.
// It gets the card too, so its workspace cards (Why?, decisions …) can use
// the card's own copy instead of repeating it.
export interface ProjectWidget {
  label: string;
  fullscreen?: boolean; // the widget takes the whole screen and every input, Esc leaves
  mount: (el: HTMLElement, card: ProjectCard) => Promise<void | (() => void)> | void | (() => void);
}

// Facet buttons (in the card head, and on some signature visuals): each
// opens the same shared overlay (facet-overlay.ts) — Live-Demo -> widget
// or the demo link, B2B -> the YourBrand accessible-site link.
// Screens -> the card's screenshots as a gallery. Self -> no overlay: the
// portfolio's own card, its "demo" is the page you're on (main.ts).
// YourBrand's switchable modules, as its registry names them
// (TENANT_MODULES in the YourBrand repo); labels in UI.vizModules.
export const TENANT_MODULES = ["chat", "matching", "payments", "hidden", "board", "caretaker", "orgs", "shop"] as const;
export type TenantModule = (typeof TENANT_MODULES)[number];

export type MailFolder = "what" | "why" | "learned" | "origin";
export type Detail = { about: string; points: string[] };

// One tenant in YourBrand's Screens facet: what it is, what it booked, a
// click-through clip (.mp4) and its screens, each as desktop and mobile.
export interface TenantShowcase {
  name: string;
  // Its primary brand color (--color-primary-fixed-dim in its tenant.json).
  color: string;
  kind: string;
  about: string;
  tier: string;
  modules: TenantModule[];
  video: { src: string; poster: string; alt: string };
  // `mobile` is missing where the phone capture was unusable.
  screenshots: { src: string; mobile?: string; alt: string }[];
}

export type FacetKind ="live-demo" | "b2b" | "screens" | "self";

// Which arrangement + signature visual a card uses (see the file header).
export type CardLayout = "blueprint" | "inbox" | "viewport" | "editor" | "terminal" | "keys" | "pinboard" | "storyboard" | "portrait" | "ramp" | "orders";

// Which of the three project groups a card belongs to. The cards are
// ordered by group (projects-data.ts); the group's word shows up around
// the "Projekte" heading while its cards are on screen (project-groups.ts).
export type ProjectGroup = "big" | "tools" | "along";

export interface ProjectCard {
  id: string;
  group: ProjectGroup;
  layout: CardLayout;
  // Short genre label in the card head ("White-Label-SaaS").
  kind: string;
  // The card's own color, any CSS color (usually one of the --note-N tokens).
  accent: string;
  learnGoal: string;
  title: string;
  claim: string;
  // Three short bullet points for the phone list (lite), the whole card
  // opens in the project sheet (project-sheet.ts).
  points?: string[];
  what?: string;
  tags?: string[];
  meta?: string;
  links?: ProjectLink[];
  decisions?: string[];
  challenge?: string;
  origin?: string;
  status?: string;
  // Unresolved content questions, shown visibly on the card until answered.
  open?: string[];
  screenshots?: { src: string; alt: string }[];
  // YourBrand's Screens facet: an intro, then one accordion section per
  // tenant instead of a flat gallery of `screenshots`.
  tenantsIntro?: string;
  tenants?: TenantShowcase[];
  // TschoBBo's desktop card: its architecture as code — the pipeline's
  // stages (name, file, resulting job status) and a code excerpt.
  arch?: { steps: [string, string, string][]; code: string };
  // TschoBBo's desktop card: extra mails per folder, [subject, body], after
  // the one the folder opens with (built from what/learnGoal/…).
  mailbox?: Record<MailFolder, [string, string][]>;
  // YourBrand's desktop card: per core layer (same order as UI.vizLayers)
  // and per module, a sentence and a few points.
  layers?: Detail[];
  moduleInfo?: Record<TenantModule, Detail>;
  // YourBrand's desktop card, charts beside "hours" and "timeline": hours
  // as [label, low, high] (a single estimate has low = high) and phases as
  // [label, first month, last month], months counted from April 2026.
  hoursChart?: [string, number, number][];
  timelineChart?: [string, number, number][];
  // The tools' and the renderer's desktop cards (big-cards.ts): short labels
  // they lay out on their own — AniScript's features, the renderer's steps
  // from the first formula to the skull CT, ReleaseWatcher's sources with
  // each one's quirk, Oskalizer's modes as [name, what it does].
  features?: string[];
  steps?: string[];
  sources?: [string, string][];
  modes?: [string, string][];
  // The big three's engineering flows (#eng/<id>, src/engineering/): a
  // link tile beside the facet buttons.
  graph?: string;
  // Loadtest's visual: the latest ramp as [req/s, p95 ms, within budget].
  ramp?: [number, number, boolean][];
  // kev.dev's desktop card: per section of this page (same order as
  // UI.vizStory) what it does, the files behind it and what is reusable.
  // Past UI.vizStory's sections a part brings its own name and line (the
  // languages, which run through every section); pros/cons are optional.
  parts?: { name?: string; line?: string; does: string; files: string[]; reuse: string; pros?: string[]; cons?: string[] }[];
  // A character to put on the card's visual (TschoBBo's mascot).
  mascot?: { src: string; alt: string };
  widget?: ProjectWidget;
  // Which facet buttons this card shows, in display order.
  facets?: FacetKind[];
}

