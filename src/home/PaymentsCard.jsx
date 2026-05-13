import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import moment from "moment-timezone";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Carousel from "react-material-ui-carousel";
import { langConversionHelper } from "@/_helpers";
import { CreditCardSwitch } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";

import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import ForwardIcon from "@mui/icons-material/Forward";
import { CustomAnimatedButton } from "../_helpers/customMUI";

const BlueTextTypography = withStyles({
  root: {
    color: "#00798c",
    fontWeight: 600,
  },
})(Typography);

const CustomButton = withStyles({
  root: {
    minWidth: 10,
    borderRadius: 45,
  },
  label: {
    color: "#111",
  },
})(Button);

const useStyles = makeStyles(() => ({
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    textAlign: "left",
  },
  redCardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    color: "red",
    textAlign: "left",
  },
  redAttentionCardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    color: "#d1495b",
    textAlign: "left",
  },
  customIcon: {
    color: "#76bc21",
    height: 90,
    width: 90,
    opacity: 0.2,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 16,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  customTypoDue: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  customTypo2: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 36,
    marginTop: -10,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  customTypo2Due: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -5,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  labelTypo: {
    fontSize: 20,
    fontWeight: 600,
  },
  labelTypoDue: {
    fontSize: 20,
    fontWeight: 600,
    marginTop: 20,
  },
  infoTypo: {
    fontSize: 14,
    fontWeight: 400,
  },
  buttonUpdate: {
    textTransform: "none",
  },
  creditCardHolder: {
    width: 50,
    height: 32,
    border: "1px solid #1c355e",
    borderRadius: 4,
    marginLeft: 40,
  },
  creditCard: {
    paddingTop: 2,
    width: 46,
    height: 28,
  },
  carouselWrapper: {
    position: "relative",
    minHeight: 250,
    maxHeight: 260,
  },
  customCarouselIndicators: {
    position: "absolute",
    zIndex: 100,
    bottom: -5,
    marigins: 0,
    padding: 0,
    width: "100%",
    //textAnchor: "bottom",
    textAlign: "center",
  },
}));

function PaymentsCard({
  dashboardInfo,
  updateSelectedNav,
  carouselIndex,
  onPaymentChange,
  balance,
  paymentMethod,
}) {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const [multiPayments, setMultiPayments] = useState(false);

  useEffect(() => {
    if (dashboardInfo.length > 1) setMultiPayments(true);
  }, []);

  const activePaymentMethod = paymentMethod.filter(
    (x) => x.CreditCardStatus === "Active"
  )[0] || {
    CurrentState: "None",
  };

  const sortedItems = dashboardInfo.sort((a, b) => {
    const dateA = new Date(a.paymentDate);
    const dateB = new Date(b.paymentDate);
    const currentDate = new Date();

    if (dateA < currentDate && dateB >= currentDate) {
      return -1;
    } else if (dateA >= currentDate && dateB < currentDate) {
      return 1;
    } else {
      return dateA - dateB;
    }
  });

  return (
    <div>
      <Carousel
        className={classes.carouselWrapper}
        autoPlay={false}
        onChange={(active) => onPaymentChange(active)}
        startAt={carouselIndex}
        navButtonsAlwaysInvisible={true}
        indicators={multiPayments}
        indicatorContainerProps={{
          className: classes.customCarouselIndicators,
        }}
      >
        {sortedItems.map((nextPayment, index) => {
          let paymentMonth = "";
          let paymentDay = "";
          if (
            nextPayment.CurrentState !== "None" &&
            nextPayment.CurrentState !== "Undefined"
          ) {
            paymentMonth = nextPayment.paymentDate.substr(
              0,
              nextPayment.paymentDate.indexOf(" ")
            );
            if (i18n.language !== "en")
              paymentMonth = langConversionHelper.monthAbbrevConversion(
                paymentMonth,
                i18n.language
              );
            paymentDay = nextPayment.paymentDate.substr(
              nextPayment.paymentDate.indexOf(" ") + 1
            );
          }
          const isAutopay =
            activePaymentMethod.CurrentState !== "None" &&
            activePaymentMethod.CreditCardStatus === "Active";
          const showBalance =
            nextPayment.CurrentState === "None" ||
            (nextPayment.CurrentState !== "None" &&
              nextPayment.paidToDate !== null &&
              moment().isAfter(nextPayment.paidToDate) === false &&
              balance > 0);

          const showUpcomingPaymentTitle =
            balance <= 0 && //this is valid for (isAutopay === true || isAutopay === false)
            (nextPayment.CurrentState === "None" ||
              (nextPayment.CurrentState !== "None" &&
                nextPayment.paidToDate !== null &&
                moment().isAfter(nextPayment.paidToDate) === false));
          const showAttentionNeededTitle =
            (balance > 0 && isAutopay) || //this is valid for (isAutopay === true || isAutopay === false)
            (balance > 0 &&
              isAutopay === false &&
              nextPayment.CurrentState !== "None" &&
              nextPayment.paidToDate !== null &&
              moment().isAfter(nextPayment.paidToDate) === false);
          const showPaymentPastDueTitle =
            isAutopay === false &&
            nextPayment.CurrentState !== "None" &&
            moment().isAfter(nextPayment.paidToDate) === true;

          return (
            <React.Fragment key={index}>
              <Grid
                item
                style={{
                  height: 36,
                  //marginTop: -5,
                  marginBottom:
                    nextPayment.CurrentState === "None"
                      ? 20
                      : (showPaymentPastDueTitle === true ||
                          showUpcomingPaymentTitle ||
                          isAutopay === true) &&
                        nextPayment.CurrentState !== "None"
                      ? 40
                      : 20,
                }}
              >
                <Grid container direction="row">
                  <Grid item xs={10}>
                    {showUpcomingPaymentTitle ? (
                      <Typography className={classes.cardHeader}>
                        {t("home.upcomingPayments")}
                      </Typography>
                    ) : showAttentionNeededTitle ? (
                      <Typography className={classes.redAttentionCardHeader}>
                        {t("home.paymentAttentionNeeded")}
                      </Typography>
                    ) : showPaymentPastDueTitle ? (
                      <Typography className={classes.redAttentionCardHeader}>
                        {t("home.paymentPastDue")}
                      </Typography>
                    ) : (
                      <Typography className={classes.cardHeader}>
                        {t("home.upcomingPayments")}
                      </Typography>
                    )}
                  </Grid>
                  <Grid item xs={2} style={{ marginTop: -3 }}>
                    <CustomButton
                      component={RouterLink}
                      to="payments"
                      variant="contained"
                      color="secondary"
                      startIcon={
                        <ForwardIcon
                          style={{ marginLeft: 14, color: "#1c355e" }}
                        />
                      }
                      style={{ width: 36, height: 36 }}
                      onClick={() => {
                        updateSelectedNav("/payments");
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid
                container
                direction="row"
                justifyContent="flex-start"
                style={{
                  //marginTop:
                  // isAutopay && balance <= 0
                  //   ? -40
                  //   : multiPayments === true &&
                  //     balance > 0 &&
                  //     moment().isAfter(nextPayment.paidToDate) === false
                  //   ? 10
                  //   : -20,
                  marginTop: -20,
                }}
              >
                <Grid item xs={4}>
                  <InsertInvitationIcon className={classes.customIcon} />
                  {showAttentionNeededTitle ||
                  showPaymentPastDueTitle ||
                  (balance > 0 && paymentMonth === "") ? (
                    <Typography className={classes.customTypoDue}>
                      {t("payments.due")}
                    </Typography>
                  ) : (
                    <Typography className={classes.customTypo}>
                      {paymentMonth}
                    </Typography>
                  )}
                  {showAttentionNeededTitle ||
                  showPaymentPastDueTitle ||
                  (balance > 0 && paymentMonth === "") ? (
                    <Typography className={classes.customTypo2Due}>
                      {t("payments.now")}
                    </Typography>
                  ) : (
                    <Typography className={classes.customTypo2}>
                      {paymentDay}
                    </Typography>
                  )}
                </Grid>
                <Grid item xs={1}>
                  <Divider
                    orientation="vertical"
                    style={{
                      backgroundColor: "rgba(28,53,94,0.8)",
                      marginTop: 3,
                      marginLeft: 11,
                      width: 2,
                    }}
                  />
                </Grid>
                {showPaymentPastDueTitle &&
                nextPayment.CurrentState === "None" ? (
                  <Typography className={classes.labelTypoDue}>
                    ${" "}
                    {nextPayment.CurrentState !== null &&
                    nextPayment.paymentAmount > 0 &&
                    showBalance === false
                      ? parseFloat(nextPayment.paymentAmount).toFixed(2)
                      : parseFloat(balance).toFixed(2)}
                  </Typography>
                ) : (
                  <Grid item xs={7} style={{ textAlign: "left" }}>
                    <Typography className={classes.labelTypo}>
                      ${" "}
                      {nextPayment.CurrentState !== null &&
                      nextPayment.paymentAmount > 0 &&
                      showBalance === false
                        ? parseFloat(nextPayment.paymentAmount).toFixed(2)
                        : parseFloat(balance).toFixed(2)}
                    </Typography>
                    {nextPayment.CurrentState !== "None" ? (
                      <>
                        {showBalance === false ? (
                          <Typography
                            className={classes.labelTypo}
                            style={
                              i18n.language === "es" ||
                              nextPayment.paymentType.includes("BiWeekly") ||
                              nextPayment.paymentType.length > 15
                                ? { fontSize: 18 }
                                : {}
                            }
                          >
                            {i18n.language.startsWith("en")
                              ? nextPayment.paymentType
                              : langConversionHelper.paymentConversion(
                                  nextPayment.paymentType,
                                  i18n.language
                                )}
                          </Typography>
                        ) : null}
                        <Typography className={classes.infoTypo}>
                          {nextPayment.vehYear + " " + nextPayment.make}
                        </Typography>
                        <Typography className={classes.infoTypo}>
                          {nextPayment.model}
                        </Typography>
                      </>
                    ) : null}
                  </Grid>
                )}

                {isAutopay === true &&
                nextPayment.CurrentState !== "None" &&
                moment().isAfter(nextPayment.paidToDate, "day") === false &&
                balance <= 0 ? (
                  <>
                    <Grid
                      item
                      xs={12}
                      style={{
                        marginLeft: 16,
                        textAlign: "left",
                        marginTop: "default",
                      }}
                    >
                      <Typography>{t("home.autoPay")}</Typography>
                    </Grid>
                    <Grid item xs={4} style={{ marginTop: 4 }}>
                      <div style={{ marginLeft: 40 }}>
                        <CreditCardSwitch
                          cardType={
                            nextPayment.cardType !== undefined
                              ? nextPayment.cardType
                              : activePaymentMethod.cardType
                          }
                        />
                      </div>
                    </Grid>
                    <Grid
                      item
                      xs={4}
                      style={{ textAlign: "center", paddingTop: 8 }}
                    >
                      <BlueTextTypography>
                        {t("home.endingIn")}
                      </BlueTextTypography>
                    </Grid>
                    <Grid
                      item
                      xs={3}
                      style={{ textAlign: "left", paddingTop: 8 }}
                    >
                      <Typography style={{ fontWeight: 600 }}>
                        {nextPayment.CurrentState !== "None" &&
                        nextPayment.ccLastFour !== undefined
                          ? nextPayment.ccLastFour
                          : activePaymentMethod.ccLastFour}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      style={{
                        marginLeft: 16,
                        textAlign: "center",
                        marginTop:
                          nextPayment.CurrentState === "None" &&
                          multiPayments === false
                            ? 10
                            : 5,
                      }}
                    >
                      <Typography style={{ fontSize: multiPayments ? 10 : 12 }}>
                        {t("home.autoPayProcessDate")}
                      </Typography>
                    </Grid>
                  </>
                ) : (
                  <>
                    <Grid
                      item
                      xs={12}
                      style={{
                        marginLeft: 16,
                        textAlign: "center",
                        marginTop:
                          showPaymentPastDueTitle === true &&
                          nextPayment.CurrentState !== "None"
                            ? -5
                            : showUpcomingPaymentTitle === true &&
                              nextPayment.CurrentState !== "None"
                            ? 5
                            : 10, //20, // isAutopay === true ? 20 : "default",
                      }}
                    >
                      {isAutopay === false &&
                      showAttentionNeededTitle === false &&
                      (nextPayment.CurrentState === "Undefined" ||
                        nextPayment.CurrentState === "None" ||
                        nextPayment.paymentDate === undefined ||
                        nextPayment.paymentDate === null ||
                        moment().isAfter(nextPayment.paidToDate) === false ||
                        (moment().isSame(nextPayment.paidToDate, "year") &&
                          moment().isSame(nextPayment.paidToDate, "month") &&
                          moment().isSame(nextPayment.paidToDate, "day"))) ? (
                        <Typography style={{ fontSize: 16 }}>
                          {t("home.saveTime")}
                        </Typography>
                      ) : null}
                      <RouterLink
                        to={{
                          pathname: "payments",
                          paymentProps: { tabId: 2 },
                        }}
                      >
                        <CustomAnimatedButton
                          onClick={() => {
                            updateSelectedNav("/payments");
                          }}
                        >
                          {showPaymentPastDueTitle === true &&
                          nextPayment.CurrentState !== "None" ? (
                            <>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                            </>
                          ) : null}
                          {isAutopay === false &&
                          showAttentionNeededTitle === false &&
                          (nextPayment.CurrentState === "Undefined" ||
                            nextPayment.CurrentState === "None" ||
                            nextPayment.paymentDate === undefined ||
                            nextPayment.paymentDate === null ||
                            moment().isAfter(nextPayment.paidToDate) ===
                              false ||
                            (moment().isSame(nextPayment.paidToDate, "year") &&
                              moment().isSame(
                                nextPayment.paidToDate,
                                "month"
                              ) &&
                              moment().isSame(nextPayment.paidToDate, "day")))
                            ? t("home.signUpButton")
                            : t("payments.makePaymentButton")}
                        </CustomAnimatedButton>
                      </RouterLink>
                      {showPaymentPastDueTitle === true &&
                      nextPayment.CurrentState !== "None" ? (
                        <Typography
                          style={{
                            fontSize: showBalance === true ? 13 : 10,
                            marginTop: -5,
                            color: "#00798c",
                          }}
                        >
                          {t("home.paymentQuote")}
                        </Typography>
                      ) : null}
                    </Grid>
                  </>
                )}
              </Grid>
            </React.Fragment>
          );
        })}
      </Carousel>
    </div>
  );
}

PaymentsCard.propTypes = {
  dashboardInfo: PropTypes.array.isRequired,
  balance: PropTypes.number.isRequired,
  updateSelectedNav: PropTypes.func.isRequired,
  onPaymentChange: PropTypes.func.isRequired,
  carouselIndex: PropTypes.number.isRequired,
  paymentMethod: PropTypes.array.isRequired,
};

export default PaymentsCard;
