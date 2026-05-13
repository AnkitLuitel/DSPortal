import React from "react";
import { act, render, screen } from "@testing-library/react";
import PersonalInformation from "../PersonalInformation";
import { I18nextProvider } from "react-i18next";
import i18n from "../../i18n";
import "@testing-library/jest-dom";
jest.mock("../../_api/registerApi", () => ({
  __esModule: true,
  UserVerify: () => {},
}));
jest.mock("../../_api/usersApi", () => ({
  __esModule: true,
  validateReCaptcha: () => {},
}));

describe("Render the Register Personal Information component correctly", () => {
  test("Show the correct label for the Email Address", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      );
      let emailAddressLabel = await screen.queryAllByText(/Email Address/i);
      expect(emailAddressLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the First Name", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      );
      let firstNameLabel = await screen.queryAllByText(/First Name/i);
      expect(firstNameLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the Last Name", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      );
      let lastNameLabel = await screen.queryAllByText(/Last Name/i);
      expect(lastNameLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the Phone Type", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      );
      let phoneTypeLabel = await screen.queryAllByText(/Phone Type/i);
      expect(phoneTypeLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the Phone Number", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      );
      let phoneNumberLabel = await screen.queryAllByText(/Phone Number/i);
      expect(phoneNumberLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for Date of birth", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <PersonalInformation />
        </I18nextProvider>
      );
      let dateOfBirthLabel = await screen.queryAllByText(/Date of Birth/i);
      expect(dateOfBirthLabel[0]).toBeInTheDocument();
    });
  });
});
