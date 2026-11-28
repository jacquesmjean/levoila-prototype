/* ============================================================================
 * tenant.config.js — TechFides Core · Sovereign Operating System for Non-Profits
 * ----------------------------------------------------------------------------
 * SINGLE SOURCE OF TENANT IDENTITY. One file per client instance.
 * Everything the front end needs to brand and scope itself lives here, so the
 * application code (servicedesk.html) ships identically to every tenant and
 * only this file changes.
 *
 * The anon key is safe in the browser: Row-Level Security means it can read
 * NOTHING unless the signed-in user is on the staff allowlist, and every
 * SECURITY DEFINER RPC re-checks the caller's role server-side.
 *
 * TENANT 001 — EnnobleRise Global Trust. Provisioned 22 Aug 2026.
 * ========================================================================== */
window.TENANT_CONFIG = {
  /* ---- Backend (this tenant's OWN Supabase project — database-per-tenant) ---- */
  supabaseUrl: "https://knsuzpcaatwfevulphhw.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtuc3V6cGNhYXR3ZmV2dWxwaGh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MTkyNTksImV4cCI6MjEwMjk5NTI1OX0.KFszTEu_kCvNNLBLnCvtkzyfSPOdZT0AsHG79buXtBA",

  /* ---- Identity / branding ---- */
  org: {
    governingBody: "the Trustee",       // EnnobleRise is a trust; the Advisory Board advises, it does not govern
    name: "EnnobleRise",
    legalName: "EnnobleRise Global Trust",   // used by the audit bundle export
    product: "Mission Control",
    domain: "ennoblerise.org",
    tenantId: "ennoblerise",                 // must match tenant_settings.tenant_id
    tagline: "Youth, educators and women — programs across eight countries.",
    motto: "Every person carries innate worth. Our work is to awaken it.",
    staffOnlyNote: "Authorized EnnobleRise staff only. Every action is recorded.",
    confidentialityNote: "Beneficiary data is held in confidence under the trust's data-stewardship policy.",
    // The mark as it appears on ennoblerise.org
    wordmark: "EnnobleRise™",
    wordmarkSub: "GLOBAL TRUST",
    logoUrl: "https://ennoblerise.org/images/emblem.png",
    donateQrUrl: "https://ennoblerise.org/images/qr-donate-zeffy.png",   // used by the picture maker
    blogLabel: "Insights",
    // Accounts are provisioned by an administrator; nobody self-registers.
    allowSelfSignup: false,
    /* ---- Public pages (transparency ledger, donor portal, signing) ---- */
    footerLine: "Ennobling youth, educators and women worldwide",
    address: "5720 Frisco Square Blvd, Suite 4020, Frisco, TX 75034",
    ein: "41-6941522",
    description: "a 501(c)(3) public charity",
    contactEmail: "engage@ennoblerise.org",
    scholarshipUrl: "https://ennoblerise.org/en/scholarship",
    programsUrl: "https://ennoblerise.org/en/programs",
    programsLabel: "Programs",
    publicIntro: "Trust is the only currency a charity really has. So we show the books. Every dollar raised and every dollar spent, sorted by country and by pillar, updated as the money moves. No summaries you have to take on faith, no numbers behind a login.",
    publicLocalNoteTitle: "Every country, its own record",
    publicLocalNote: "Programme spending in each of the eight countries is logged by the team doing the work. Restricted gifts, scholarship funds among them, are tracked separately and spent only on what they were given for.",
    pendingNote: "The first programme dollars move in FY2027. The moment they do, every gift and every payment will appear here, line by line. This page is the promise, published before there is anything to hide.",
    donateUrl: "https://ennoblerise.org/en/donate"
  },

  /* ---- Insights (the blog) and social ---- */
  blogUrl: "https://ennoblerise.org/en/blog",
  blogCategories: ["Foundational Wealth", "Insights", "Youth", "Educators", "Women", "Announcement"],
  languages: ["en", "fr", "es"],

  /* ---- Navigation labels in the organization's own vocabulary ---- */
  labels: {
    overview: "Command Center",
    tickets: "Front Desk",
    beneficiaries: "Stakeholder Intake",
    donors: "Donors & Stewards",
    content: "Content Calendar",
    blog: "Insights",
    board: "Advisory Board",
    people: "People & Resources"
  },

  /* ---- Stakeholder intake: everyone who comes to the Trust, in one place ---- */
  intake: {
    title: "Stakeholder Intake",
    newTitle: "New stakeholder intake",
    typeLabel: "Stakeholder type",
    types: ["Participant (youth, educator or woman)", "Grant organization", "Donor", "Vendor", "Volunteer", "Ambassador", "Program partner", "School or institution", "Media"],
    programHint: "Youth Ennoblement / Educator Leadership / Women's Enterprise",
    description: "Everyone who comes to the Trust starts here: participants, grant organizations, donors, vendors, volunteers, ambassadors and partners. Each intake moves from review to approval, with its documents and decisions kept in one confidential record."
  },

  /* ---- Finance ---- */
  fundGoal: 150000,                  // Strategy 2026–2027: $120K grants + $10K micro-donations + $20K signature drives
  fundGoalLabel: "2026–2027 Funding Target",
  partnerKinds: { technology: "Technology partner", program: "Program partner", legacy: "Legacy partner", service: "Service partner", education: "Education partner", municipal: "Municipal partner", media: "Media and documentary partner" },
  currency: "USD",

  /* ---- Program taxonomy (drives the ledger "Project" picklist) ---- */
  projects: [
    "Youth Ennoblement",
    "Educator Leadership",
    "Women's Financial Resilience",
    "Michael G. Henry Legacy Scholarship",
    "Headquarters"
  ],

  /* ---- Countries in scope (drives the ledger "Country" picklist) ----
     Fallback only. tenant_settings.countries is authoritative and an admin can
     edit it from Settings without a deploy. This list mirrors country_programs
     as of 3 Nov 2026. */
  countries: ["Belize", "Cameroon", "Haiti", "India", "Nigeria", "South Africa", "Sri Lanka", "United Kingdom", "United States"],

  /* ---- Brand palette — read off ennoblerise.org's own stylesheet 22 Aug 2026:
     --navy-deep #13255E · --navy #1E3A8A · --gold #D9A514
     --gold-bright #FBBF24 · --ink #1F2937 · --ivory #FFFFFF          ---- */
  brand: {
    navy: "#1E3A8A",        // --navy on the site: primary
    deep: "#13255E",        // --navy-deep: sidebar, hero, sign-in
    deeper: "#0B1640",      // the darkest stop in those gradients
    gold: "#D9A514",
    softGold: "#FBBF24",    // --gold-bright
    ink: "#1F2937",
    limestone: "#F1F4F9",   // cool neutral to sit with their navy
    cream: "#FAFBFD",
    // Typography follows lib/fonts.ts on the public site.
    displayFont: "Fraunces",
    bodyFont: "Karla"
  }
};

/* Back-compat: older code paths read window.LEVOILA_SD_CONFIG. Keep them working. */
window.LEVOILA_SD_CONFIG = window.TENANT_CONFIG;
