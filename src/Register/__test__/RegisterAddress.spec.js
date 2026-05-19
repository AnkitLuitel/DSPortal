import React from "react";
import { render, screen } from "@testing-library/react";
import Address from "../Address";
import { I18nextProvider } from "react-i18next";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { ThemeProvider as StylesThemeProvider } from "@mui/styles";
import i18n from "../../i18n";
import "@testing-library/jest-dom";
const theme = createTheme();
function renderAddress() {
  sessionStorage.setItem("LSCountryCode", "USA");
  return render(<StylesThemeProvider theme={theme}>
      <ThemeProvider theme={theme}>
        <I18nextProvider i18n={i18n}>
          <Address />
        </I18nextProvider>
      </ThemeProvider>
    </StylesThemeProvider>);
}
describe("Render the Register Address component correctly", () => {
  test("Show the correct label for the first address line", async () => {
    renderAddress();
    let addressLabel = await screen.findAllByText(/Address Line 1/i);
    expect(addressLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for the seconds address line", async () => {
    renderAddress();
    let addressLabel = await screen.findAllByText(/Address Line 2/i);
    expect(addressLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for the City, County, State", async () => {
    renderAddress();
    let cityCountyStateLabel = await screen.findAllByText(/City, County, State/i);
    expect(cityCountyStateLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for the zip code", async () => {
    renderAddress();
    let zipLabel = await screen.findAllByText(/Zip/i);
    expect(zipLabel[0]).toBeInTheDocument();
  });
});
