import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { validatePrivyP256Key } from "../src/runtime-config.js";

describe("Virtuals signer key shape", () => {
  it("accepts base64 PKCS#8 P-256 and rejects unrelated keys", () => {
    const valid = generateKeyPairSync("ec", { namedCurve: "prime256v1" })
      .privateKey.export({ format: "der", type: "pkcs8" }).toString("base64");
    expect(validatePrivyP256Key(valid)).toBe(valid);
    const wrongCurve = generateKeyPairSync("ec", { namedCurve: "secp256k1" })
      .privateKey.export({ format: "der", type: "pkcs8" }).toString("base64");
    expect(() => validatePrivyP256Key(wrongCurve)).toThrow("not a valid P-256");
    expect(() => validatePrivyP256Key("0x1234")).toThrow("not a valid P-256");
    expect(() => validatePrivyP256Key("not-a-key")).toThrow("must be base64");
  });
});
