/** Every number in the app reads the same way, whatever language the browser uses: 1,180 and 1.12. */
export const decimal = (value: number, digits = 2) => value.toLocaleString("en-US", { maximumFractionDigits: digits });

export const whole = (value: number) => decimal(value, 0);
