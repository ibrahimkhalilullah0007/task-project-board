import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("customer journey section", () => {
  it("renders How it works with who it is for and every journey step", () => {
    const html = renderToString(<App />);
    expect(html).toContain("How it works");
    expect(html).toContain(
      "For a small team or freelancer who wants planned, moving, review and done work visible in one place, starting from sample tasks.",
    );
    for (const title of [
      "See the whole board",
      "Add a task",
      "Move work forward",
      "Edit as plans change",
      "Pick up where you left off",
    ]) {
      expect(html).toContain(title);
    }
  });
});
