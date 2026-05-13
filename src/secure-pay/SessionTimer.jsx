import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import Cookies from "universal-cookie";
import NumberFormat from "react-number-format";

import Grid from "@mui/material/Grid";
import makeStyles from "@mui/styles/makeStyles";

import SecurePaySummary from "./SecurePaySummary";

const SESSION_EXPIRY_COOKIE = "securePaySessionExpiry";
const SESSION_TIMEOUT_SECONDS = 600;

const useStyles = makeStyles(() => ({
  label: {
    fontSize: 16,
    fontWeight: 500,
    textAlign: "center",
    color: "#1c355e",
  },
}));

let SessionTimer = ({
  setIsExpired,
  validateSecurePaymentData,
  setIsSuccess,
}) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const cookies = new Cookies();
  const [loadingTime, setLoadingTime] = useState(true);
  const getTimeLeft = () => {
    const expiresAt = Number(cookies.get(SESSION_EXPIRY_COOKIE));

    if (!expiresAt) {
      return SESSION_TIMEOUT_SECONDS;
    }

    return Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  };

  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const intervalRef = useRef();

  useEffect(() => {
    const clearSessionCookies = () => {
      cookies.remove("sessionTimeLeft", { path: "/" });
      cookies.remove(SESSION_EXPIRY_COOKIE, { path: "/" });
    };

    const updateTimer = () => {
      const nextTimeLeft = getTimeLeft();
      setTimeLeft(nextTimeLeft);

      if (nextTimeLeft <= 0) {
        clearInterval(intervalRef.current);
        clearSessionCookies();
        setIsExpired(true);
      }
    };

    updateTimer();

    intervalRef.current = setInterval(() => {
      updateTimer();
    }, 1000);

    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <Grid style={{ marginTop: 20 }}>
      <Grid item>
        <div style={{ textAlign: "center" }}>
          <span className={classes.label}>{t("securepay.sessionTimer")}</span>
          <span
            style={{
              color: timeLeft <= 120 ? "red" : "#1c355e",
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            {formatTime(timeLeft)}
          </span>
        </div>
        <div className={classes.label}>
          <span className={classes.label}>{t("securepay.client")}</span>
          <span className={classes.label}>
            {validateSecurePaymentData.clientName}
          </span>
        </div>
        <div className={classes.label}>
          <span className={classes.label}>{t("securepay.amountDue")}</span>
          <span className={classes.label}>
            <NumberFormat
              value={validateSecurePaymentData.amountDue}
              displayType={"text"}
              thousandSeparator={true}
              prefix={"$ "}
              xs={1}
              decimalScale={2}
              fixedDecimalScale={true}
            />
          </span>
        </div>
      </Grid>
      <Grid item>
        <SecurePaySummary
          validateSecurePaymentData={validateSecurePaymentData}
          loadingTime={loadingTime}
          setLoadingTime={setLoadingTime}
          setIsSuccess={setIsSuccess}
        />
      </Grid>
    </Grid>
  );
};

SessionTimer.propTypes = {
  setIsExpired: PropTypes.func.isRequired,
  setIsSuccess: PropTypes.func.isRequired,
  validateSecurePaymentData: PropTypes.object,
};

export default SessionTimer;
