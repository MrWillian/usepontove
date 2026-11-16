import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

function Probe() {
  return <p>ok</p>;
}

test("renders a component", () => {
  render(<Probe />);
  expect(screen.getByText("ok")).toBeInTheDocument();
});
