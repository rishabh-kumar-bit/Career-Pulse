import { render, screen } from "@testing-library/react";

import App from "./App";

test("renders login screen by default", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /forgot password/i })).toBeInTheDocument();
});
