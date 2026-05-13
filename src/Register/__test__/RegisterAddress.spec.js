import React from "react";
import { act, render, screen } from "@testing-library/react";
import Address from "../Address";
import { I18nextProvider } from "react-i18next";
import i18n from "../../i18n";
import "@testing-library/jest-dom";

describe("Render the Register Address component correctly", () => {
  test("Show the correct label for the first address line", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Address />
        </I18nextProvider>
      );
      let addressLabel = await screen.queryAllByText(/Address Line 1/i);
      expect(addressLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the seconds address line", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Address />
        </I18nextProvider>
      );
      let addressLabel = await screen.queryAllByText(/Address Line 2/i);
      expect(addressLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the City, County, State", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Address />
        </I18nextProvider>
      );
      let cityCountyStateLabel = await screen.queryAllByText(
        /City, County, State/i
      );
      expect(cityCountyStateLabel[0]).toBeInTheDocument();
    });
  });
  test("Show the correct label for the zip code", async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={i18n}>
          <Address />
        </I18nextProvider>
      );
      let zipLabel = await screen.queryAllByText(/Zip/i);
      expect(zipLabel[0]).toBeInTheDocument();
    });
  });
});
