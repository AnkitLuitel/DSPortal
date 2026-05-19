import React, { forwardRef, useCallback } from "react";
import PropTypes from "prop-types";
function formatPhone(value, countryCode) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 10);
  if (countryCode === "AU") {
    return [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7, 10)].filter(Boolean).join("-");
  }
  if (digits.length <= 3) return digits ? `(${digits}` : "";
  if (digits.length <= 6) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  }
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
const TextMaskPhone = forwardRef((props, ref) => {
  const {
    name,
    onChange,
    value,
    ...other
  } = props;
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const setRef = useCallback(element => {
    if (typeof ref === "function") {
      ref(element);
    } else if (ref) {
      ref.current = element;
    }
  }, [ref]);
  const handleChange = event => {
    const formattedValue = formatPhone(event.target.value, countryCode);
    onChange?.({
      ...event,
      target: {
        ...event.target,
        name,
        value: formattedValue
      }
    });
  };
  return <input {...other} ref={setRef} value={formatPhone(value, countryCode)} onChange={handleChange} />;
});
TextMaskPhone.displayName = "TextMaskPhone";
TextMaskPhone.propTypes = {
  inputRef: PropTypes.object,
  name: PropTypes.string,
  onChange: PropTypes.func,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
};
export default TextMaskPhone;
