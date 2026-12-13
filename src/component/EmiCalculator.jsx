import { useMemo, useState } from "react";
import styles from "./EmiCalculator.module.css";

const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 50 },
  years: { min: 1, max: 40 },
  months: { min: 1, max: 480 },
};

const parseNum = (s) => {
  const clean = String(s).replace(/[,\s]/g, "");
  if (clean === "" || !/^\d*\.?\d*$/.test(clean)) return NaN;
  return Number(clean);
};

export function calcEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

export default function EmiCalculator({ currency = "INR", locale = "en-IN" }) {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("9.5");
  const [tenure, setTenure] = useState("5");
  const [unit, setUnit] = useState("years");
  const [touched, setTouched] = useState({});
  const [theme, setTheme] = useState(() => {
    try {
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [locale, currency]
  );

  const errors = useMemo(() => {
    const e = {};
    const a = parseNum(amount);
    if (Number.isNaN(a)) e.amount = "Enter the loan amount as a number.";
    else if (a < LIMITS.amount.min || a > LIMITS.amount.max)
      e.amount = `Amount must be between ${money.format(LIMITS.amount.min)} and ${money.format(LIMITS.amount.max)}.`;

    const r = parseNum(rate);
    if (Number.isNaN(r)) e.rate = "Enter the interest rate as a number.";
    else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
      e.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;

    const t = parseNum(tenure);
    const lim = LIMITS[unit];
    if (Number.isNaN(t)) e.tenure = "Enter the tenure as a number.";
    else if (!Number.isInteger(t)) e.tenure = "Tenure must be a whole number.";
    else if (t < lim.min || t > lim.max)
      e.tenure = `Tenure must be between ${lim.min} and ${lim.max} ${unit}.`;
    return e;
  }, [amount, rate, tenure, unit, money]);

  const valid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!valid) return null;
    const P = parseNum(amount);
    const months = unit === "years" ? parseNum(tenure) * 12 : parseNum(tenure);
    const emi = calcEmi(P, parseNum(rate), months);
    const total = emi * months;
    const interest = total - P;
    return { emi, total, interest, months, principalPct: (P / total) * 100 };
  }, [valid, amount, rate, tenure, unit]);

  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));
  const showErr = (k) => touched[k] && errors[k];

  const field = (key, label, value, setter, hint, suffix) => (
    <div className={styles.field}>
      <label htmlFor={`emi-${key}`}>{label}</label>
      <div className={`${styles.inputWrap} ${showErr(key) ? styles.hasError : ""}`}>
        <input
          id={`emi-${key}`}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => setter(e.target.value)}
          onBlur={() => touch(key)}
          aria-invalid={!!showErr(key)}
          aria-describedby={`emi-${key}-msg`}
        />
        {suffix}
      </div>
      <p id={`emi-${key}-msg`} className={showErr(key) ? styles.err : styles.hint} role={showErr(key) ? "alert" : undefined}>
        {showErr(key) ? errors[key] : hint}
      </p>
    </div>
  );

  return (
    <section className={styles.root} data-theme={theme} aria-labelledby="emi-title">
      <div className={styles.header}>
        <h2 id="emi-title" className={styles.title}>Loan EMI calculator</h2>
        <div className={styles.toggle} role="group" aria-label="Colour theme">
          {["light", "dark"].map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)}>
              {t === "light" ? "Light" : "Dark"}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.grid}>
        <form className={styles.form} onSubmit={(e) => e.preventDefault()} noValidate>
          {field("amount", "Loan amount", amount, setAmount, "Principal you plan to borrow.")}
          {field("rate", "Interest rate", rate, setRate, "Annual rate, reducing balance.", <span className={styles.suffix}>% p.a.</span>)}
          {field(
            "tenure",
            "Tenure",
            tenure,
            setTenure,
            "Whole number of years or months.",
            <div className={styles.toggle} role="group" aria-label="Tenure unit">
              {["years", "months"].map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => setUnit(u)}
                >
                  {u === "years" ? "Yr" : "Mo"}
                </button>
              ))}
            </div>
          )}
        </form>

        <div className={styles.out} aria-live="polite">
          {result ? (
            <>
              <p className={styles.label}>Monthly EMI</p>
              <p className={styles.big}>{money.format(result.emi)}</p>

              <div
                className={styles.bar}
                role="img"
                aria-label={`${result.principalPct.toFixed(0)}% principal, ${(100 - result.principalPct).toFixed(0)}% interest`}
              >
                <span style={{ width: `${result.principalPct}%` }} />
              </div>
              <div className={styles.legend}>
                <span><i className={`${styles.dot} ${styles.dotP}`} /> Principal</span>
                <span><i className={`${styles.dot} ${styles.dotI}`} /> Interest</span>
              </div>

              <dl className={styles.rows}>
                <div><dt>Total interest</dt><dd>{money.format(result.interest)}</dd></div>
                <div><dt>Total payment</dt><dd>{money.format(result.total)}</dd></div>
                <div><dt>Instalments</dt><dd>{result.months} months</dd></div>
              </dl>
            </>
          ) : (
            <p className={styles.empty}>Fix the highlighted fields to see your EMI.</p>
          )}
        </div>
      </div>
    </section>
  );
}