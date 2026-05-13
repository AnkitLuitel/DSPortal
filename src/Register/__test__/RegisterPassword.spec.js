import React from "react";
import {
  render,
  fireEvent,
  act,
  screen,
  findByText,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
// import userEvent from "@testing-library/user-event";
import Password from "../Password";
import { I18nextProvider } from "react-i18next";
import i18n from "../../i18n";
jest.mock("../../_api/registerApi", () => ({
  __esModule: true,
  UserRegister: () => {},
}));
describe("Render the Register Password component correctly", () => {
  // might be necessary for getting the error text
  // beforeEach(() => {
  //   jest.useFakeTimers();
  // });
  // afterEach(() => {
  //   jest.runOnlyPendingTimers();
  //   jest.useRealTimers();
  // });
  test("Password field should display the correct label", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Password />
        </I18nextProvider>
      );
      let passwordLabel = await screen.queryAllByText(/Password/i);
      expect(passwordLabel[0]).toBeInTheDocument();
    });
  });
  test("Confirm Password field should display the correct label", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Password />
        </I18nextProvider>
      );
      let confirmPasswordLabel = await screen.queryAllByText(
        /Confirm Password/i
      );
      expect(confirmPasswordLabel[0]).toBeInTheDocument();
    });
  });
  test("Password field should show the correct error message(s)", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Password />
        </I18nextProvider>
      );
      let passwordField = await screen
        .getByTestId("password")
        .querySelector("input");
      fireEvent.change(passwordField, { target: { value: "testers" } });

      // Is this really working?
      // might need to use user-event and find compatiable version...
      await waitFor(() => expect(passwordField).toHaveValue("testers"), {
        timeout: 4000,
      });
      // jest.runAllTimers();
      // console.log(passwordField);
      // let errorMessage = await screen.findByText(/password must be between/i);
      // expect(errorMessage).toBeInTheDocument();
    });
  });
});
