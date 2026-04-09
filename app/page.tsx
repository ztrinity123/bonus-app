"use client";

import React, { useMemo, useState } from "react";

// ---------- FORMATTERS ----------
const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const formatWhole = (n: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

const round = (n: number, places = 6) => {
  const factor = 10 ** places;
  return Math.round(n * factor) / factor;
};

// ---------- PMT ----------
function pmt(rate: number, nper: number, pv: number) {
  if (!rate) return -(pv / nper);
  const pow = Math.pow(1 + rate, nper);
  return -(rate * pv * pow) / (pow - 1);
}

// ---------- STYLES ----------
const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f3f4f6",
  padding: 24,
  fontFamily: "Arial, Helvetica, sans-serif",
  color: "#1f2937",
};

const wrapStyle: React.CSSProperties = {
  maxWidth: 1300,
  margin: "0 auto",
};

const titleStyle: React.CSSProperties = {
  marginTop: 0,
  marginBottom: 20,
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "1px",
  fontSize: 30,
};

const sheetStyle: React.CSSProperties = {
  background: "white",
  border: "1px solid #cfcfcf",
  borderRadius: 8,
  overflow: "hidden",
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
};

const sectionHeaderStyle: React.CSSProperties = {
  background: "#1f4e78",
  color: "white",
  padding: "10px 12px",
  fontWeight: 700,
  fontSize: 14,
  letterSpacing: "0.3px",
  textTransform: "uppercase",
};

const subHeaderStyle: React.CSSProperties = {
  background: "#d9e2f3",
  color: "#1f1f1f",
  padding: "8px 10px",
  fontWeight: 700,
  borderTop: "1px solid #cfcfcf",
  borderBottom: "1px solid #cfcfcf",
  textTransform: "uppercase",
  fontSize: 13,
};

const rowStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "240px 1fr",
  borderBottom: "1px solid #e5e7eb",
};

const labelStyle: React.CSSProperties = {
  padding: "10px 12px",
  fontWeight: 600,
  borderRight: "1px solid #e5e7eb",
  background: "#f8fafc",
  display: "flex",
  alignItems: "center",
  minHeight: 42,
};

const valueCellStyle: React.CSSProperties = {
  padding: "6px 10px",
  display: "flex",
  alignItems: "center",
  background: "white",
  minHeight: 42,
};

const outputCellStyle: React.CSSProperties = {
  ...valueCellStyle,
  fontWeight: 700,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  border: "1px solid #bdbdbd",
  borderRadius: 4,
  fontSize: 14,
  boxSizing: "border-box",
};

const twoColStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 20,
  alignItems: "start",
};

const goalGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr",
  gap: 20,
  padding: 16,
  background: "#ffffff",
};

const goalCardStyle: React.CSSProperties = {
  border: "1px solid #d1d5db",
  borderRadius: 6,
  overflow: "hidden",
  background: "#fff",
};

// ---------- INPUTS ----------
function CurrencyInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [display, setDisplay] = React.useState(value === 0 ? "" : formatWhole(value));

  React.useEffect(() => {
    setDisplay(value === 0 ? "" : formatWhole(value));
  }, [value]);

  return (
    <input
      value={display}
      onChange={(e) => {
        const raw = e.target.value.replace(/,/g, "");
        setDisplay(e.target.value);

        if (raw === "") {
          onChange(0);
          return;
        }

        const num = Number(raw);
        if (!isNaN(num)) onChange(Math.round(num));
      }}
      onBlur={() => {
        setDisplay(value === 0 ? "" : formatWhole(value));
      }}
      style={inputStyle}
    />
  );
}

function PercentInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [display, setDisplay] = React.useState((value * 100).toFixed(2));

  const formatPercentDisplay = (decimalValue: number) =>
    ((decimalValue || 0) * 100).toFixed(2);

  return (
    <input
      value={display}
      onFocus={() => {
        setDisplay(formatPercentDisplay(value));
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDisplay(raw);

        if (raw === "") {
          onChange(0);
          return;
        }

        const num = Number(raw);
        if (!isNaN(num)) {
          onChange(round(num / 100, 6));
        }
      }}
      onBlur={() => {
        setDisplay(formatPercentDisplay(value));
      }}
      style={inputStyle}
    />
  );
}

function NumberInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [display, setDisplay] = React.useState(value === 0 ? "" : String(value));

  React.useEffect(() => {
    setDisplay(value === 0 ? "" : String(value));
  }, [value]);

  return (
    <input
      value={display}
      onChange={(e) => {
        const raw = e.target.value;
        setDisplay(raw);

        if (raw === "") {
          onChange(0);
          return;
        }

        const num = Number(raw);
        if (!isNaN(num)) onChange(num);
      }}
      onBlur={() => {
        setDisplay(value === 0 ? "" : String(value));
      }}
      style={inputStyle}
    />
  );
}

// ---------- LAYOUT HELPERS ----------
function Row({
  label,
  input,
}: {
  label: string;
  input: React.ReactNode;
}) {
  return (
    <div style={rowStyle}>
      <div style={labelStyle}>{label}</div>
      <div style={valueCellStyle}>{input}</div>
    </div>
  );
}

function OutputRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div style={rowStyle}>
      <div
        style={{
          ...labelStyle,
          background: highlight ? "#e2f0d9" : "#f8fafc",
        }}
      >
        {label}
      </div>
      <div
        style={{
          ...outputCellStyle,
          background: highlight ? "#f0f8eb" : "white",
        }}
      >
        {value}
      </div>
    </div>
  );
}

type PropertyState = {
  noi: number;
  cap: number;
  interestRate: number;
  ltv: number;
  amortization: number;
  closingCosts: number;
};

function calcProperty(
  property: PropertyState,
  costSegSplit: number,
  combinedTax: number
) {
  const price = property.cap ? property.noi / property.cap : 0;
  const loanAmount = price * property.ltv;
  const cashDown =
    price * (1 - property.ltv) + loanAmount * property.closingCosts;
  const monthlyPayment = pmt(
    property.interestRate / 12,
    property.amortization * 12,
    loanAmount
  );
  const annualDebtService = Math.abs(monthlyPayment) * 12;
  const dscr = annualDebtService ? property.noi / annualDebtService : 0;
  const depreciableValueYr1 = price * costSegSplit;
  const potentialTaxSavingsYr1 = depreciableValueYr1 * combinedTax;
  const potentialSavingsMultiple = cashDown
    ? potentialTaxSavingsYr1 / cashDown
    : 0;

  return {
    price,
    loanAmount,
    cashDown,
    monthlyPayment,
    dscr,
    depreciableValueYr1,
    potentialTaxSavingsYr1,
    potentialSavingsMultiple,
  };
}

function PropertySheet({
  title,
  property,
  setProperty,
  costSegSplit,
  combinedTax,
}: {
  title: string;
  property: PropertyState;
  setProperty: React.Dispatch<React.SetStateAction<PropertyState>>;
  costSegSplit: number;
  combinedTax: number;
}) {
  const r = useMemo(
    () => calcProperty(property, costSegSplit, combinedTax),
    [property, costSegSplit, combinedTax]
  );

  const update = (key: keyof PropertyState, value: number) => {
    setProperty((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div style={sheetStyle}>
      <div style={sectionHeaderStyle}>{title}</div>

      <div style={subHeaderStyle}>Property Information</div>
      <Row label="NOI" input={<CurrencyInput value={property.noi} onChange={(v) => update("noi", v)} />} />
      <Row label="CAP" input={<PercentInput value={property.cap} onChange={(v) => update("cap", v)} />} />
      <OutputRow label="Price" value={money(r.price)} highlight />

      <div style={subHeaderStyle}>Debt Terms</div>
      <Row
        label="Interest Rate"
        input={<PercentInput value={property.interestRate} onChange={(v) => update("interestRate", v)} />}
      />
      <Row label="LTV" input={<PercentInput value={property.ltv} onChange={(v) => update("ltv", v)} />} />
      <Row
        label="Amortization"
        input={<NumberInput value={property.amortization} onChange={(v) => update("amortization", v)} />}
      />
      <Row
        label="Closing Costs (%)"
        input={<PercentInput value={property.closingCosts} onChange={(v) => update("closingCosts", v)} />}
      />
      <OutputRow label="Cash Down" value={money(r.cashDown)} />
      <OutputRow label="Monthly Payment" value={money(Math.abs(r.monthlyPayment))} />
      <OutputRow label="DSCR" value={`${r.dscr.toFixed(2)}x`} />

      <div style={subHeaderStyle}>Depreciation / Tax Impact</div>
      <OutputRow label="Depreciable Value Yr 1" value={money(r.depreciableValueYr1)} />
      <OutputRow
        label="Potential Tax Savings Yr 1"
        value={money(r.potentialTaxSavingsYr1)}
        highlight
      />
      <OutputRow
        label="Potential $:$ Savings"
        value={`${r.potentialSavingsMultiple.toFixed(2)}x`}
      />
    </div>
  );
}

// ---------- PAGE ----------
export default function Page() {
  const [federalTax, setFederalTax] = useState(0.37);
  const [stateTax, setStateTax] = useState(0.035);
  const [bonusSplit, setBonusSplit] = useState(0.8);
  const [activeIncome, setActiveIncome] = useState(0);
  const [taxBurden, setTaxBurden] = useState(1000000);

  const [property1, setProperty1] = useState<PropertyState>({
    noi: 220000,
    cap: 0.075,
    interestRate: 0.06,
    ltv: 0.65,
    amortization: 25,
    closingCosts: 0.02,
  });

  const [property2, setProperty2] = useState<PropertyState>({
    noi: 300000,
    cap: 0.055,
    interestRate: 0.06,
    ltv: 0.55,
    amortization: 25,
    closingCosts: 0.02,
  });

  const combinedTax = federalTax + stateTax;

  const purchaseAmount = useMemo(() => {
    if (activeIncome !== 0) {
      return bonusSplit ? activeIncome / bonusSplit : 0;
    }
    return combinedTax && bonusSplit ? taxBurden / combinedTax / bonusSplit : 0;
  }, [activeIncome, taxBurden, combinedTax, bonusSplit]);

  return (
    <div style={pageStyle}>
      <div style={wrapStyle}>
        <h1 style={titleStyle}>Bonus Depreciation Calculator</h1>

        <div style={{ ...sheetStyle, marginBottom: 20 }}>
          <div style={sectionHeaderStyle}>Goal Box</div>

          <div style={goalGridStyle}>
            <div style={goalCardStyle}>
              <div style={subHeaderStyle}>Tax Assumptions</div>
              <Row
                label="Federal Tax %"
                input={<PercentInput value={federalTax} onChange={setFederalTax} />}
              />
              <Row
                label="State Tax %"
                input={<PercentInput value={stateTax} onChange={setStateTax} />}
              />
              <OutputRow label="Combined Tax %" value={pct(combinedTax)} highlight />
            </div>

            <div style={goalCardStyle}>
              <div style={subHeaderStyle}>Bonus Depreciation</div>
              <Row
                label="Eligible for Bonus Depreciation Yr 1"
                input={<PercentInput value={bonusSplit} onChange={setBonusSplit} />}
              />
            </div>

            <div style={goalCardStyle}>
              <div style={subHeaderStyle}>Target Inputs / Output</div>
              <Row
                label="Active Income"
                input={<CurrencyInput value={activeIncome} onChange={setActiveIncome} />}
              />
              <Row
                label="Tax Burden"
                input={<CurrencyInput value={taxBurden} onChange={setTaxBurden} />}
              />
              <OutputRow label="Purchase Amount" value={money(purchaseAmount)} highlight />
            </div>
          </div>

          
        </div>

        <div style={twoColStyle}>
          <PropertySheet
            title="Example Property #1"
            property={property1}
            setProperty={setProperty1}
            costSegSplit={bonusSplit}
            combinedTax={combinedTax}
          />

          <PropertySheet
            title="Example Property #2"
            property={property2}
            setProperty={setProperty2}
            costSegSplit={bonusSplit}
            combinedTax={combinedTax}
          />
        </div>
      </div>
    </div>
  );
}