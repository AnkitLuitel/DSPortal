import { SanitizeEmail } from "../utils/EmailUtils";

describe("Email Mask", () => {
  test("Should mask an existing email for user confirmation", () => {
    let exampleEmails = ["abc@123.com", "averylongusername@gmail.com"];
    let expectedOutput = ["abc@123.com", "aver*************@gmail.com"];
    exampleEmails.forEach((email, index) => {
      expect(SanitizeEmail(email)).toEqual(expectedOutput[index]);
    });
  });
});
