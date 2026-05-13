import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import GoogleReCaptchaText from "../GoogleReCaptchaText";
import { I18nextProvider } from "react-i18next";
import i18n from "../../i18n";

describe("GoogleReCaptchaText", () => {
  test("it should display the correct english text", () => {
    const thing = render(
      <I18nextProvider i18n={i18n}>
        <GoogleReCaptchaText />
      </I18nextProvider>
    );
    let text = screen.getByText(
      /This site is protected by reCAPTCHA and the Google/i
    );
    expect(text).toBeInTheDocument();
  });
  test("it should display the correct spanish text", () => {
    i18n.changeLanguage("es");
    const thing = render(
      <I18nextProvider i18n={i18n}>
        <GoogleReCaptchaText />
      </I18nextProvider>
    );
    let text = screen.getByText(
      /Este sitio está protegido por reCAPTCHA y se aplican la/i
    );
    expect(text).toBeInTheDocument();
  });
});
