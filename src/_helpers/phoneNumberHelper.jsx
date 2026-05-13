export function phoneNumberFormat(phoneNumber) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  if (phoneNumber === null || phoneNumber === undefined) {
    return "";
  }
  const cleanNumber = phoneNumber.replace(/\D/g, "");

  if (countryCode === "AU") {
    return cleanNumber.replace(
      /^(\d{1})(\d{1})(\d{2})(\d{3})(\d{3})$/,
      "$1$2$3-$4-$5"
    );
  } else if (countryCode === "EU") {
    return cleanNumber.replace(/^(\d{13})$/, "$1");
  } else {
    return cleanNumber.replace(/^(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");
  }
}
