# Loan EMI Calculator

A small React component that calculates the monthly EMI, total interest and total payment for a loan.

## About this project

This project was built for the **Credit Samadhan interview**. The assignment:

> Build a small loan EMI calculator as a web component (React preferred): inputs for amount, interest rate and tenure, input validation, and a monthly EMI plus total interest output. Share a GitHub repo or CodeSandbox link with a short README.

How the brief is covered:

| Requirement                      | Where it is covered                                              |
| -------------------------------- | ---------------------------------------------------------------- |
| React web component              | `src/EmiCalculator.jsx`, a self-contained component              |
| Amount, interest rate and tenure | Three inputs, with tenure in years or months                     |
| Input validation                 | Inline errors with the allowed range for each field (see below)  |
| Monthly EMI and total interest   | Shown in the results panel, with total payment and a split bar   |
| GitHub repo and short README     | This repository, with automatic deployment to GitHub Pages       |


## Features

- Inputs for loan amount, annual interest rate and tenure (years or months)
- Input validation with inline error messages
- Monthly EMI, total interest, total payment and number of instalments
- Principal vs. interest split bar
- Light (light blue and white) and dark themes with a switch in the header
- Accessible: labelled fields, `aria-live` results, visible keyboard focus, reduced-motion support
- Styles scoped with a CSS module, no UI library needed

## Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/<your-username>/emi-calculator.git
cd emi-calculator
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173).

Other scripts:

| Command           | What it does                      |
| ----------------- | --------------------------------- |
| `npm run build`   | Creates a production build in `dist/` |
| `npm run preview` | Serves the production build locally |


```

| Prop       | Type   | Default   | Description                          |
| ---------- | ------ | --------- | ------------------------------------ |
| `currency` | string | `"INR"`   | ISO currency code used for formatting |
| `locale`   | string | `"en-IN"` | Locale used for number formatting     |

## How the EMI is calculated

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P`: loan amount
- `r`: monthly interest rate (annual rate ÷ 12 ÷ 100)
- `n`: number of monthly instalments

If the rate is 0%, the EMI is simply `P ÷ n`. Total payment is `EMI × n`, and total interest is total payment minus `P`. The formula is exported as `calcEmi(principal, annualRate, months)`.

## Validation rules

| Field  | Rule                                        |
| ------ | ------------------------------------------- |
| Amount | Number between 1,000 and 100,000,000        |
| Rate   | Number between 0% and 50%                   |
| Tenure | Whole number, 1–40 years or 1–480 months    |

## License

MIT