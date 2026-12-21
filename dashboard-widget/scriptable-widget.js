// Dashboard widget for iPhone (Scriptable) — small size.
// Shows what you must do and the emails you must answer.

// ---- Settings: fill these in ----
const API_URL = "https://YOUR-APP.vercel.app/api/widget";
const TOKEN = "PASTE_YOUR_WIDGET_TOKEN";
const DASHBOARD_URL = "https://YOUR-APP.vercel.app";
// ---------------------------------

const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), "dashboard-widget-cache.json");

async function loadData() {
  try {
    const req = new Request(API_URL);
    req.headers = { Authorization: `Bearer ${TOKEN}` };
    req.timeoutInterval = 10;
    const data = await req.loadJSON();
    if (req.response.statusCode !== 200) throw new Error(`HTTP ${req.response.statusCode}`);
    fm.writeString(cachePath, JSON.stringify(data));
    return { data, stale: false };
  } catch (e) {
    if (fm.fileExists(cachePath)) {
      return { data: JSON.parse(fm.readString(cachePath)), stale: true };
    }
    return { data: null, stale: true, error: String(e) };
  }
}

const text = Color.dynamic(new Color("#1c1c1e"), new Color("#f2f2f7"));
const muted = Color.dynamic(new Color("#6e6e73"), new Color("#a1a1a6"));
const taskColor = new Color("#ff9f0a");
const mailColor = new Color("#0a84ff");

function section(w, icon, label, color, items, lineOf) {
  const head = w.addStack();
  head.centerAlignContent();
  const sym = head.addImage(SFSymbol.named(icon).image);
  sym.imageSize = new Size(12, 12);
  sym.tintColor = color;
  head.addSpacer(4);
  const t = head.addText(`${label}`);
  t.font = Font.semiboldSystemFont(12);
  t.textColor = text;
  head.addSpacer();
  const n = head.addText(String(items.length));
  n.font = Font.boldSystemFont(14);
  n.textColor = color;

  w.addSpacer(2);
  if (items.length === 0) {
    const d = w.addText("All done");
    d.font = Font.systemFont(11);
    d.textColor = muted;
  }
  for (const item of items.slice(0, 2)) {
    const l = w.addText("• " + lineOf(item));
    l.font = Font.systemFont(11);
    l.textColor = text;
    l.lineLimit = 1;
  }
}

const { data, stale, error } = await loadData();
const w = new ListWidget();
w.backgroundColor = Color.dynamic(Color.white(), new Color("#1c1c1e"));
w.url = DASHBOARD_URL;
w.setPadding(12, 12, 12, 12);
w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

if (!data) {
  const t = w.addText("Can't reach dashboard");
  t.font = Font.semiboldSystemFont(12);
  t.textColor = text;
  const e = w.addText(error || "");
  e.font = Font.systemFont(9);
  e.textColor = muted;
} else {
  section(w, "checklist", "To do", taskColor, data.tasks || [], (x) => x.title);
  w.addSpacer(6);
  section(w, "envelope.fill", "Reply", mailColor, data.emails || [], (x) =>
    x.from ? `${x.from}: ${x.subject}` : x.subject
  );
  w.addSpacer();
  const f = w.addText(stale ? "Offline · cached" : "Updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
  f.font = Font.systemFont(8);
  f.textColor = muted;
}

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  await w.presentSmall();
}
Script.complete();
