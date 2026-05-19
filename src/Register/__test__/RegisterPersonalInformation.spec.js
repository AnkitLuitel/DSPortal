import React from "react";
import { render, screen } from "@testing-library/react";
import PersonalInformation from "../PersonalInformation";
import { I18nextProvider } from "react-i18next";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { ThemeProvider as StylesThemeProvider } from "@mui/styles";
import i18n from "../../i18n";
import "@testing-library/jest-dom";
jest.mock("../../_api/registerApi", () => ({
  __esModule: true,
  UserVerify: () => {}
}));
jest.mock("../../_api/usersApi", () => ({
  __esModule: true,
  validateReCaptcha: () => {}
}));
const theme = createTheme();
function renderPersonalInformation() {
  sessionStorage.setItem("LSCountryCode", "USA");
  return render(<StylesThemeProvider theme={theme}>
      <ThemeProvider theme={theme}>
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      </ThemeProvider>
    </StylesThemeProvider>);
}
describe("Render the Register Personal Information component correctly", () => {
  test("Show the correct label for the Email Address", async () => {
    renderPersonalInformation();
    let emailAddressLabel = await screen.findAllByText(/Email Address/i);
    expect(emailAddressLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for the First Name", async () => {
    renderPersonalInformation();
    let firstNameLabel = await screen.findAllByText(/First Name/i);
    expect(firstNameLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for the Last Name", async () => {
    renderPersonalInformation();
    let lastNameLabel = await screen.findAllByText(/Last Name/i);
    expect(lastNameLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for the Phone Number", async () => {
    renderPersonalInformation();
    let phoneNumberLabel = await screen.findAllByText(/Phone Number/i);
    expect(phoneNumberLabel[0]).toBeInTheDocument();
  });
  test("Show the correct label for Date of birth", async () => {
    renderPersonalInformation();
    let dateOfBirthLabel = await screen.findAllByText(/Date of Birth/i);
    expect(dateOfBirthLabel[0]).toBeInTheDocument();
  });
});
