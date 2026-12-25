import { describe, expect, it } from "vitest";
import { parseDependencies } from "./validation";

describe("parseDependencies", () => {
  it("accepts a package and version", () => expect(parseDependencies("express@4.18.2")).toEqual(["express@4.18.2"]));
  it("accepts scoped packages", () => expect(parseDependencies("@types/node@22.0.0")).toEqual(["@types/node@22.0.0"]));
  it("accepts multiple lines and ignores blanks", () => expect(parseDependencies(" express@4.18.2\n\n lodash@4.17.20 ")).toEqual(["express@4.18.2", "lodash@4.17.20"]));
  it("rejects empty input", () => expect(parseDependencies(" \n ")).toBeNull());
  it("rejects missing version", () => expect(parseDependencies("express")).toBeNull());
  it("rejects empty version", () => expect(parseDependencies("express@")).toBeNull());
});
