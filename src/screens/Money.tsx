import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Header, PhraseCard, Section } from "../components/ui";
import { db } from "../db";
import Expenses from "../components/Expenses";

// Default rate: about 300 VND for 1 INR (Dec 2026). Editable, stored on this phone.
const DEFAULT_RATE = 300;

const NOTES = [10_000, 20_000, 50_000, 100_000, 200_000, 500_000];

const PRICES: [string, string][] = [
  ["Bánh mì", "20,000–35,000"],
  ["Phở / noodle soup (street)", "40,000–60,000"],
  ["Coffee", "20,000–40,000"],
  ["Bottle of water (500 ml)", "5,000–10,000"],
  ["Fresh coconut", "20,000–40,000"],
  ["Short Grab bike ride", "20,000–40,000"],
  ["Sleeper bus, long distance", "250,000–500,000"],
];

const PHRASES = [
  { id: "m-howmuch", en: "How much is this?", vi: "Cái này bao nhiêu tiền?" },
  { id: "m-expensive", en: "Too expensive!", vi: "Đắt quá!" },
  {
    id: "m-discount",
    en: "Can you lower the price?",
    vi: "Bớt cho tôi được không?",
  },
  { id: "m-card", en: "Do you accept cards?", vi: "Có nhận thẻ không?" },
  {
    id: "m-write",
    en: "Please write the price",
    vi: "Làm ơn viết giá ra giúp tôi",
  },
  { id: "m-receipt", en: "Can I have a receipt?", vi: "Cho tôi xin hóa đơn" },
];

const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");

export default function Money() {
  const rateRec = useLiveQuery(() => db.meta.get("vndPerInr"), []);
  const rate = (rateRec?.value as number | undefined) ?? DEFAULT_RATE;
  const [vnd, setVnd] = useState("");
  const [inr, setInr] = useState("");
  const [tab, setTab] = useState<"budget" | "convert">("budget");

  const onVnd = (v: string) => {
    const n = parseFloat(v.replace(/[^\d.]/g, ""));
    setVnd(v);
    setInr(isNaN(n) ? "" : fmt(n / rate));
  };
  const onInr = (v: string) => {
    const n = parseFloat(v.replace(/[^\d.]/g, ""));
    setInr(v);
    setVnd(isNaN(n) ? "" : fmt(n * rate));
  };
  const editRate = async () => {
    const v = window.prompt(
      "How many VND for 1 INR? (check xe.com when online)",
      String(rate),
    );
    const n = v ? parseFloat(v) : NaN;
    if (!isNaN(n) && n > 0) await db.meta.put({ id: "vndPerInr", value: n });
  };

  return (
    <>
      <Header title="Money" back />
      <main className="page">
        <div className="seg tabs">
          <button
            className={tab === "budget" ? "on" : ""}
            onClick={() => setTab("budget")}
          >
            Budget & expenses
          </button>
          <button
            className={tab === "convert" ? "on" : ""}
            onClick={() => setTab("convert")}
          >
            Converter
          </button>
        </div>
        {tab === "budget" && <Expenses rate={rate} />}
        {tab === "convert" && (
          <>
            <div className="card form">
              <label className="muted">Vietnamese đồng (VND)</label>
              <input
                inputMode="numeric"
                placeholder="e.g. 150,000"
                value={vnd}
                onChange={(e) => onVnd(e.target.value)}
                className="big-input"
              />
              <label className="muted">Indian rupees (INR)</label>
              <input
                inputMode="decimal"
                placeholder="e.g. 500"
                value={inr}
                onChange={(e) => onInr(e.target.value)}
                className="big-input"
              />
              <button className="link" onClick={editRate}>
                Rate: 1 INR = {rate} VND · change
              </button>
            </div>

            <Section title="Notes at a glance">
              <div className="notes-grid">
                {NOTES.map((n) => (
                  <button
                    key={n}
                    className="card note-chip"
                    onClick={() => onVnd(String(n))}
                  >
                    <div className="note-vnd">
                      {(n / 1000).toLocaleString()}k
                    </div>
                    <div className="muted">≈ ₹{fmt(n / rate)}</div>
                  </button>
                ))}
              </div>
              <p className="note">
                Watch out: 20k and 500k notes are both blue, and 10k and 200k
                are both brownish. Count the zeros before handing over.
              </p>
            </Section>

            <Section title="Fair prices (VND)">
              <div className="card">
                {PRICES.map(([item, price]) => (
                  <div key={item} className="price-row">
                    <span>{item}</span>
                    <span className="price">{price}</span>
                  </div>
                ))}
                <p className="muted">Rough guide; tourist areas cost more.</p>
              </div>
            </Section>

            <Section title="Phrases">
              {PHRASES.map((p) => (
                <PhraseCard key={p.id} id={p.id} en={[p.en]} vi={[p.vi]} />
              ))}
            </Section>
          </>
        )}
      </main>
    </>
  );
}
