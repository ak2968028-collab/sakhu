export interface LengthPiece {
  ft: number;
  inch: number;
}

export interface SummedLength {
  rawFt: number;
  rawIn: number;
  normFt: number;
  normIn: number;
  decimalFt: number;
}

export interface TimberCalculation {
  cftOne: number;
  cftTotal: number;
  priceOne: number;
  priceTotal: number;
}

/**
 * Sums multiple lengths given in feet and inches, returning both raw totals
 * and normalized feet + remaining inches plus decimal feet.
 */
export function sumFtIn(pieces: LengthPiece[]): SummedLength {
  const rawFt = pieces.reduce((acc, p) => acc + Math.max(0, p.ft), 0);
  const rawIn = pieces.reduce((acc, p) => acc + Math.max(0, p.inch), 0);
  const totalInches = rawFt * 12 + rawIn;
  const normFt = Math.floor(totalInches / 12);
  const normIn = Number((totalInches - normFt * 12).toFixed(2));
  const decimalFt = totalInches / 12;

  return { rawFt, rawIn, normFt, normIn, decimalFt };
}

/**
 * Standard Indian timber formula:
 * CFT = (Length_ft * Width_in * Breadth_in) / 144
 * Price = CFT * ratePerCft
 */
export function calculateTimberPrice(
  lengthFt: number,
  widthIn: number,
  breadthIn: number,
  ratePerCft: number,
  qty = 1
): TimberCalculation {
  const safeL = Math.max(0, lengthFt);
  const safeW = Math.max(0, widthIn);
  const safeB = Math.max(0, breadthIn);
  const safeQty = Math.max(1, Math.floor(qty));
  const safeRate = Math.max(0, ratePerCft);

  const cftOne = (safeL * safeW * safeB) / 144;
  const cftTotal = cftOne * safeQty;
  const priceOne = cftOne * safeRate;
  const priceTotal = cftTotal * safeRate;

  return { cftOne, cftTotal, priceOne, priceTotal };
}

export function formatINR(amount: number): string {
  return Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
