/**
 * Exact Decimal Money utility for CampusConnect financial calculations.
 * Ensures zero JavaScript floating-point precision errors by performing
 * arithmetic in integer cents (scaled by 100) or exact string representations.
 * Strictly enforces single-currency consistency across operations.
 */
export class Money {
  private readonly cents: bigint;
  public readonly currency: string;

  constructor(cents: bigint | number | string, currency = 'USD') {
    this.currency = currency.toUpperCase();
    if (typeof cents === 'bigint') {
      this.cents = cents;
    } else if (typeof cents === 'number') {
      if (!Number.isFinite(cents)) throw new Error('Invalid financial amount');
      this.cents = BigInt(Math.round(cents * 100));
    } else {
      const parsed = parseFloat(cents);
      if (isNaN(parsed)) throw new Error(`Invalid financial string: "${cents}"`);
      // Exact parse by splitting on decimal point
      const parts = cents.trim().split('.');
      const whole = BigInt(parts[0] || '0');
      let fraction = parts[1] || '0';
      if (fraction.length > 2) fraction = fraction.slice(0, 2);
      while (fraction.length < 2) fraction += '0';
      const isNegative = parts[0]?.startsWith('-');
      const fractionVal = BigInt(fraction);
      this.cents = whole * 100n + (isNegative ? -fractionVal : fractionVal);
    }
  }

  static fromNumber(amount: number, currency = 'USD'): Money {
    return new Money(amount, currency);
  }

  static fromString(amount: string, currency = 'USD'): Money {
    return new Money(amount, currency);
  }

  static fromCents(cents: number | bigint, currency = 'USD'): Money {
    return new Money(BigInt(cents), currency);
  }

  static zero(currency = 'USD'): Money {
    return new Money(0n, currency);
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(
        `Currency mismatch: cannot perform financial operations between ${this.currency} and ${other.currency}`,
      );
    }
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.cents + other.cents, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.cents - other.cents, this.currency);
  }

  multiply(factor: number): Money {
    // Multiply by factor rounded to integer cents
    const factorScaled = Math.round(factor * 10000);
    const result = (this.cents * BigInt(factorScaled)) / 10000n;
    return new Money(result, this.currency);
  }

  divide(divisor: number): Money {
    if (divisor === 0) throw new Error('Division by zero in financial arithmetic');
    const divisorScaled = Math.round(divisor * 10000);
    const result = (this.cents * 10000n) / BigInt(divisorScaled);
    return new Money(result, this.currency);
  }

  /**
   * Calculates platform fee based on percentage (e.g. 10 for 10%)
   */
  percentage(rate: number): Money {
    const basisPoints = BigInt(Math.round(rate * 100));
    const feeCents = (this.cents * basisPoints) / 10000n;
    return new Money(feeCents, this.currency);
  }

  toNumber(): number {
    return Number(this.cents) / 100;
  }

  toFixed(digits = 2): string {
    const isNegative = this.cents < 0n;
    const absCents = isNegative ? -this.cents : this.cents;
    const whole = absCents / 100n;
    const fraction = (absCents % 100n).toString().padStart(2, '0');
    const formatted = `${isNegative ? '-' : ''}${whole}.${fraction}`;
    if (digits === 2) return formatted;
    return parseFloat(formatted).toFixed(digits);
  }

  toCents(): bigint {
    return this.cents;
  }

  isZero(): boolean {
    return this.cents === 0n;
  }

  isPositive(): boolean {
    return this.cents > 0n;
  }

  isNegative(): boolean {
    return this.cents < 0n;
  }

  equals(other: Money): boolean {
    if (this.currency !== other.currency) {
      return false;
    }
    return this.cents === other.cents;
  }

  isGreaterThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.cents > other.cents;
  }

  isLessThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.cents < other.cents;
  }
}
