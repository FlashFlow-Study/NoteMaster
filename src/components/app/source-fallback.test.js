import { expect, test } from "vitest";
import { sourceFallback } from "./source-fallback";

test("sourceFallback describes an empty description by source count", () => {
  expect(sourceFallback(null)).toBe("No description yet.");
  expect(sourceFallback(undefined)).toBe("No description yet.");
  expect(sourceFallback("")).toBe("No description yet.");
  expect(sourceFallback("nope")).toBe("No description yet.");
  expect(sourceFallback(0)).toBe("No sources yet.");
  expect(sourceFallback("0")).toBe("No sources yet.");
  expect(sourceFallback(1)).toBe("1 source");
  expect(sourceFallback("1")).toBe("1 source");
  expect(sourceFallback(2)).toBe("2 sources");
  expect(sourceFallback("3")).toBe("3 sources");
});
