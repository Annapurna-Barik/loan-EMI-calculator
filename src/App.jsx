import { useEffect, useRef, useState } from "react";
import "./App.css";

export default function App() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const [tenureUnit, setTenureUnit] = useState("years");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const amountInputRef = useRef(null);

  useEffect(() => {
    amountInputRef.current?.focus();
  }, []);

  function handleCalculate(e) {
    e.preventDefault();

    const p = Number(amount);
    const annualRate = Number(rate);
    const tenureValue = Number(years);
    const months = tenureUnit === "years" ? tenureValue * 12 : tenureValue;

    if (amount === "" || Number.isNaN(p) || p <= 0) {
      setError("Please enter a loan amount greater than 0.");
      setResult(null);
      return;
    }
    if (rate === "" || Number.isNaN(annualRate) || annualRate < 0 || annualRate > 100) {
      setError("Please enter an interest rate between 0 and 100.");
      setResult(null);
      return;
    }
    if (years === "" || Number.isNaN(tenureValue) || tenureValue < 1) {
      setError(
        tenureUnit === "years"
          ? "Please enter a tenure of at least 1 year."
          : "Please enter a tenure of at least 1 month."
      );
      setResult(null);
      return;
    }

    setError("");

    let emi;
    let totalInterest;

    if (annualRate === 0) {
      emi = p / months;
      totalInterest = 0;
    } else {
      const r = annualRate / 12 / 100;
      const factor = Math.pow(1 + r, months);
      emi = (p * r * factor) / (factor - 1);
      totalInterest = emi * months - p;
    }

    const totalPayable = p + totalInterest;
    const principalPercentage =
      totalPayable > 0 ? (p / totalPayable) * 100 : 100;
    const interestPercentage =
      totalPayable > 0 ? (totalInterest / totalPayable) * 100 : 0;

    setResult({
      emi: Math.round(emi),
      totalInterest: Math.round(totalInterest),
      totalPayable: Math.round(totalPayable),
      principalPercentage,
      interestPercentage,
    });
  }

  function handleReset() {
    setAmount("");
    setRate("");
    setYears("");
    setTenureUnit("years");
    setError("");
    setResult(null);
    amountInputRef.current?.focus();
  }

  return (
    <main className="emi-page">
      <section className="emi-card" aria-labelledby="emi-title">
        <h2 id="emi-title" className="emi-title">Loan EMI Calculator</h2>

        <form className="emi-form" onSubmit={handleCalculate}>
          <div className="form-field">
            <label htmlFor="loanAmount">Loan Amount (₹)</label>
            <input
              id="loanAmount"
              ref={amountInputRef}
              type="number"
              placeholder="500000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="interestRate">Annual Interest Rate (%)</label>
            <input
              id="interestRate"
              type="number"
              step="0.1"
              placeholder="8.5"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>

          <div className="form-field tenure-field">
            <div className="tenure-label-row">
              <label htmlFor="loanTenure">
                Tenure ({tenureUnit === "years" ? "Years" : "Months"})
              </label>
              <div className="tenure-toggle" aria-label="Tenure unit">
                <button
                  type="button"
                  className={tenureUnit === "years" ? "active" : ""}
                  aria-pressed={tenureUnit === "years"}
                  onClick={() => setTenureUnit("years")}
                >
                  Years
                </button>
                <button
                  type="button"
                  className={tenureUnit === "months" ? "active" : ""}
                  aria-pressed={tenureUnit === "months"}
                  onClick={() => setTenureUnit("months")}
                >
                  Months
                </button>
              </div>
            </div>
            <input
              id="loanTenure"
              type="number"
              placeholder="5"
              value={years}
              onChange={(e) => setYears(e.target.value)}
            />
          </div>

          {error && <p className="error-banner" role="alert">{error}</p>}

          <div className="form-actions">
            <button className="calculate-button" type="submit">
              Calculate EMI
            </button>
            <button className="reset-button" type="button" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>

        {result && (
          <div className="summary-card" aria-live="polite">
            <div className="summary-item">
              <span className="summary-label">Monthly EMI</span>
              <strong>₹{result.emi.toLocaleString("en-IN")}</strong>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total Interest</span>
              <strong>₹{result.totalInterest.toLocaleString("en-IN")}</strong>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total Payable</span>
              <strong>₹{result.totalPayable.toLocaleString("en-IN")}</strong>
            </div>
          </div>
        )}

        {result && (
          <div className="breakdown" aria-label="Principal and interest breakdown">
            <div className="breakdown-heading">
              <span>Principal vs. Interest</span>
            </div>
            <div className="breakdown-bar">
              <div
                className="principal-bar"
                style={{ width: `${result.principalPercentage}%` }}
                title={`Principal ${result.principalPercentage.toFixed(1)}%`}
              />
              <div
                className="interest-bar"
                style={{ width: `${result.interestPercentage}%` }}
                title={`Interest ${result.interestPercentage.toFixed(1)}%`}
              />
            </div>
            <div className="breakdown-legend">
              <span><i className="principal-dot" /> Principal {result.principalPercentage.toFixed(1)}%</span>
              <span><i className="interest-dot" /> Interest {result.interestPercentage.toFixed(1)}%</span>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}