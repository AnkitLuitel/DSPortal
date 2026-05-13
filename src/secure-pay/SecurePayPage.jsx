import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
// import { parse } from "date-fns";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

import UnauthorizedCard from "./UnauthorizedCard";
import SuccessCard from "./SuccessCard";
import SessionTimer from "./SessionTimer";

import { validateSecurePayment } from "../_redux/actions/paymentActions";

const SESSION_EXPIRY_COOKIE = "securePaySessionExpiry";

const SESSION_TIMEOUT_MS = 10 * 60 * 1000;

// const getSessionExpiryTime = (expirationDate) => {
//   if (!expirationDate) {
//     return Date.now() + SESSION_TIMEOUT_MS;
//   }

//   const parsedExpiration = parse(
//     expirationDate,
//     "MM/dd/yyyy hh:mm:ss a",
//     new Date(),
//   );

//   const expirationTime = parsedExpiration.getTime();

//   if (Number.isNaN(expirationTime)) {
//     return Date.now() + SESSION_TIMEOUT_MS;
//   }

//   const now = Date.now();
//   const remainingTime = expirationTime - now;

//   if (remainingTime <= 0) {
//     return now;
//   }

//   const timeToUse = Math.min(remainingTime, SESSION_TIMEOUT_MS);

//   return now + timeToUse;
// };

const getSessionExpiryTime = (expirationDate) => {
  if (!expirationDate) {
    return Date.now() + SESSION_TIMEOUT_MS;
  }

  const expirationTime = new Date(expirationDate).getTime();

  if (Number.isNaN(expirationTime)) {
    return Date.now() + SESSION_TIMEOUT_MS;
  }

  const now = Date.now();
  const remainingTime = expirationTime - now;

  if (remainingTime <= 0) {
    return now;
  }

  const timeToUse = Math.min(remainingTime, SESSION_TIMEOUT_MS);

  return now + timeToUse;
};

const useStyles = makeStyles((theme) => ({
  toolbar: theme.mixins.toolbar,
  content: { maxWidth: 1250, margin: "auto" },
  logo: { width: 140, height: 28 },
}));

function SecurePayPage({ validateSecurePayment }) {
  const classes = useStyles();
  const { t } = useTranslation();
  const { token } = useParams();
  const cookies = new Cookies();
  const [validateSecurePaymentData, setValidateSecurePaymentData] =
    useState(null);
  const [isExpired, setIsExpired] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setIsExpired(false);
    setIsSuccess(false);
    setValidateSecurePaymentData(null);
    cookies.remove("sessionTimeLeft", { path: "/" });
    cookies.remove(SESSION_EXPIRY_COOKIE, { path: "/" });

    const params = { token: token.toString() };
    validateSecurePayment(params)
      .then((response) => {
        const expiresAt = getSessionExpiryTime(response?.expirationDate);

        if (expiresAt <= Date.now()) {
          cookies.remove("sessionTimeLeft", { path: "/" });
          cookies.remove(SESSION_EXPIRY_COOKIE, { path: "/" });
          setIsExpired(true);
          return;
        }

        cookies.remove("sessionTimeLeft", { path: "/" });
        cookies.set(SESSION_EXPIRY_COOKIE, expiresAt, { path: "/" });
        setValidateSecurePaymentData({ ...response });
      })
      .catch(() => {
        cookies.remove("sessionTimeLeft", { path: "/" });
        cookies.remove(SESSION_EXPIRY_COOKIE, { path: "/" });
        setIsExpired(true);
      });
  }, [token]);

  useEffect(() => {
    if (isExpired || isSuccess) {
      cookies.remove("sessionTimeLeft", { path: "/" });
      cookies.remove(SESSION_EXPIRY_COOKIE, { path: "/" });
    }
  }, [isExpired, isSuccess]);

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      <Grid
        container
        direction="column"
        justifyContent="center"
        alignItems="center"
        padding="20px"
      >
        <Grid item>
          <Grid container direction="column">
            <Grid item>
              <img
                className={classes.logo}
                src={"./src/_images/LogoLimited.png"}
                alt="LifeSafer"
              />
            </Grid>
            <Grid item>
              <Typography
                style={{
                  fontSize: 18,
                  fontWeight: 500,
                  textAlign: "center",
                  color: "#1c355e",
                }}
              >
                {t("securepay.title")}
              </Typography>
            </Grid>
          </Grid>
        </Grid>

        {isExpired ? (
          <Grid item>
            <UnauthorizedCard />
          </Grid>
        ) : isSuccess ? (
          <SuccessCard amountDue={validateSecurePaymentData.amountDue} />
        ) : validateSecurePaymentData ? (
          <SessionTimer
            setIsExpired={setIsExpired}
            validateSecurePaymentData={validateSecurePaymentData}
            setIsSuccess={setIsSuccess}
          />
        ) : null}
      </Grid>
    </div>
  );
}

SecurePayPage.propTypes = {
  validateSecurePayment: PropTypes.func.isRequired,
};

const mapDispatchToProps = {
  validateSecurePayment,
};

export default connect(null, mapDispatchToProps)(SecurePayPage);
