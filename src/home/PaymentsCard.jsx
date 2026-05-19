import React, { useState, useEffect } from "react";
import { styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import moment from "moment-timezone";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Carousel from "@/_components/Carousel";
import { langConversionHelper } from "@/_helpers";
import { CreditCardSwitch } from "@/_components";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import ForwardIcon from "@mui/icons-material/Forward";
import { CustomAnimatedButton } from "../_helpers/customMUI";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const BlueTextTypography = styled(Typography)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    color: "#00798c",
    fontWeight: 600
  }
}, theme)));
const CustomButton = styled(Button)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    minWidth: 10,
    borderRadius: 45
  },
  label: {
    color: "#111"
  }
}, theme)));
const componentStyles = () => ({
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    textAlign: "left"
  },
  redCardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    color: "red",
    textAlign: "left"
  },
  redAttentionCardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    color: "#d1495b",
    textAlign: "left"
  },
  customIcon: {
    color: "#76bc21",
    height: 90,
    width: 90,
    opacity: 0.2
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 16,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)"
  },
  customTypoDue: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)"
  },
  customTypo2: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 36,
    marginTop: -10,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)"
  },
  customTypo2Due: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -5,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)"
  },
  labelTypo: {
    fontSize: 20,
    fontWeight: 600
  },
  labelTypoDue: {
    fontSize: 20,
    fontWeight: 600,
    marginTop: 20
  },
  infoTypo: {
    fontSize: 14,
    fontWeight: 400
  },
  buttonUpdate: {
    textTransform: "none"
  },
  creditCardHolder: {
    width: 50,
    height: 32,
    border: "1px solid #1c355e",
    borderRadius: 4,
    marginLeft: 40
  },
  creditCard: {
    paddingTop: 2,
    width: 46,
    height: 28
  },
  carouselWrapper: {
    position: "relative",
    minHeight: 250,
    maxHeight: 260
  },
  customCarouselIndicators: {
    position: "absolute",
    zIndex: 100,
    bottom: -5,
    marigins: 0,
    padding: 0,
    width: "100%",
    //textAnchor: "bottom",
    textAlign: "center"
  }
});
const StyledRoot = styled("div")(({
  theme
}) => ({
  display: "contents",
  ...Object.entries(componentStyles(theme)).reduce((acc, [className, style]) => ({
    ...acc,
    [`& .${className}, &.${className}`]: style
  }), {})
}));
function PaymentsCard({
  dashboardInfo,
  updateSelectedNav,
  carouselIndex,
  onPaymentChange,
  balance,
  paymentMethod
}) {
  const {
    t,
    i18n
  } = useTranslation();
  const [multiPayments, setMultiPayments] = useState(false);
  useEffect(() => {
    if (dashboardInfo.length > 1) setMultiPayments(true);
  }, []);
  const activePaymentMethod = paymentMethod.filter(x => x.CreditCardStatus === "Active")[0] || {
    CurrentState: "None"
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
  return <StyledRoot>
    <div>
      <Carousel className={"carouselWrapper"} autoPlay={false} onChange={active => onPaymentChange(active)} startAt={carouselIndex} navButtonsAlwaysInvisible={true} indicators={multiPayments} indicatorContainerProps={{
        className: "customCarouselIndicators"
      }}>
        {sortedItems.map((nextPayment, index) => {
          let paymentMonth = "";
          let paymentDay = "";
          if (nextPayment.CurrentState !== "None" && nextPayment.CurrentState !== "Undefined") {
            paymentMonth = nextPayment.paymentDate.substr(0, nextPayment.paymentDate.indexOf(" "));
            if (i18n.language !== "en") paymentMonth = langConversionHelper.monthAbbrevConversion(paymentMonth, i18n.language);
            paymentDay = nextPayment.paymentDate.substr(nextPayment.paymentDate.indexOf(" ") + 1);
          }
          const isAutopay = activePaymentMethod.CurrentState !== "None" && activePaymentMethod.CreditCardStatus === "Active";
          const showBalance = nextPayment.CurrentState === "None" || nextPayment.CurrentState !== "None" && nextPayment.paidToDate !== null && moment().isAfter(nextPayment.paidToDate) === false && balance > 0;
          const showUpcomingPaymentTitle = balance <= 0 && (
          //this is valid for (isAutopay === true || isAutopay === false)
          nextPayment.CurrentState === "None" || nextPayment.CurrentState !== "None" && nextPayment.paidToDate !== null && moment().isAfter(nextPayment.paidToDate) === false);
          const showAttentionNeededTitle = balance > 0 && isAutopay ||
          //this is valid for (isAutopay === true || isAutopay === false)
          balance > 0 && isAutopay === false && nextPayment.CurrentState !== "None" && nextPayment.paidToDate !== null && moment().isAfter(nextPayment.paidToDate) === false;
          const showPaymentPastDueTitle = isAutopay === false && nextPayment.CurrentState !== "None" && moment().isAfter(nextPayment.paidToDate) === true;
          return <React.Fragment key={index}>
              <Grid style={{
              height: 36,
              //marginTop: -5,
              marginBottom: nextPayment.CurrentState === "None" ? 20 : (showPaymentPastDueTitle === true || showUpcomingPaymentTitle || isAutopay === true) && nextPayment.CurrentState !== "None" ? 40 : 20
            }}>
                <Grid container sx={{
                flexDirection: "row"
              }}>
                  <Grid size={{
                  xs: 10
                }}>
                    {showUpcomingPaymentTitle ? <Typography className={"cardHeader"}>
                        {t("home.upcomingPayments")}
                      </Typography> : showAttentionNeededTitle ? <Typography className={"redAttentionCardHeader"}>
                        {t("home.paymentAttentionNeeded")}
                      </Typography> : showPaymentPastDueTitle ? <Typography className={"redAttentionCardHeader"}>
                        {t("home.paymentPastDue")}
                      </Typography> : <Typography className={"cardHeader"}>
                        {t("home.upcomingPayments")}
                      </Typography>}
                  </Grid>
                  <Grid style={{
                  marginTop: -3
                }} size={{
                  xs: 2
                }}>
                    <CustomButton component={RouterLink} to="payments" variant="contained" color="secondary" startIcon={<ForwardIcon style={{
                    marginLeft: 14,
                    color: "#1c355e"
                  }} />} style={{
                    width: 36,
                    height: 36
                  }} onClick={() => {
                    updateSelectedNav("/payments");
                  }} />
                  </Grid>
                </Grid>
              </Grid>
              <Grid container style={{
              //marginTop:
              // isAutopay && balance <= 0
              //   ? -40
              //   : multiPayments === true &&
              //     balance > 0 &&
              //     moment().isAfter(nextPayment.paidToDate) === false
              //   ? 10
              //   : -20,
              marginTop: -20
            }} sx={{
              flexDirection: "row",
              justifyContent: "flex-start"
            }}>
                <Grid size={{
                xs: 4
              }}>
                  <InsertInvitationIcon className={"customIcon"} />
                  {showAttentionNeededTitle || showPaymentPastDueTitle || balance > 0 && paymentMonth === "" ? <Typography className={"customTypoDue"}>
                      {t("payments.due")}
                    </Typography> : <Typography className={"customTypo"}>
                      {paymentMonth}
                    </Typography>}
                  {showAttentionNeededTitle || showPaymentPastDueTitle || balance > 0 && paymentMonth === "" ? <Typography className={"customTypo2Due"}>
                      {t("payments.now")}
                    </Typography> : <Typography className={"customTypo2"}>
                      {paymentDay}
                    </Typography>}
                </Grid>
                <Grid size={{
                xs: 1
              }}>
                  <Divider orientation="vertical" style={{
                  backgroundColor: "rgba(28,53,94,0.8)",
                  marginTop: 3,
                  marginLeft: 11,
                  width: 2
                }} />
                </Grid>
                {showPaymentPastDueTitle && nextPayment.CurrentState === "None" ? <Typography className={"labelTypoDue"}>
                    ${" "}
                    {nextPayment.CurrentState !== null && nextPayment.paymentAmount > 0 && showBalance === false ? parseFloat(nextPayment.paymentAmount).toFixed(2) : parseFloat(balance).toFixed(2)}
                  </Typography> : <Grid style={{
                textAlign: "left"
              }} size={{
                xs: 7
              }}>
                    <Typography className={"labelTypo"}>
                      ${" "}
                      {nextPayment.CurrentState !== null && nextPayment.paymentAmount > 0 && showBalance === false ? parseFloat(nextPayment.paymentAmount).toFixed(2) : parseFloat(balance).toFixed(2)}
                    </Typography>
                    {nextPayment.CurrentState !== "None" ? <>
                        {showBalance === false ? <Typography className={"labelTypo"} style={i18n.language === "es" || nextPayment.paymentType.includes("BiWeekly") || nextPayment.paymentType.length > 15 ? {
                    fontSize: 18
                  } : {}}>
                            {i18n.language.startsWith("en") ? nextPayment.paymentType : langConversionHelper.paymentConversion(nextPayment.paymentType, i18n.language)}
                          </Typography> : null}
                        <Typography className={"infoTypo"}>
                          {nextPayment.vehYear + " " + nextPayment.make}
                        </Typography>
                        <Typography className={"infoTypo"}>
                          {nextPayment.model}
                        </Typography>
                      </> : null}
                  </Grid>}

                {isAutopay === true && nextPayment.CurrentState !== "None" && moment().isAfter(nextPayment.paidToDate, "day") === false && balance <= 0 ? <>
                    <Grid style={{
                  marginLeft: 16,
                  textAlign: "left",
                  marginTop: "default"
                }} size={{
                  xs: 12
                }}>
                      <Typography>{t("home.autoPay")}</Typography>
                    </Grid>
                    <Grid style={{
                  marginTop: 4
                }} size={{
                  xs: 4
                }}>
                      <div style={{
                    marginLeft: 40
                  }}>
                        <CreditCardSwitch cardType={nextPayment.cardType !== undefined ? nextPayment.cardType : activePaymentMethod.cardType} />
                      </div>
                    </Grid>
                    <Grid style={{
                  textAlign: "center",
                  paddingTop: 8
                }} size={{
                  xs: 4
                }}>
                      <BlueTextTypography>
                        {t("home.endingIn")}
                      </BlueTextTypography>
                    </Grid>
                    <Grid style={{
                  textAlign: "left",
                  paddingTop: 8
                }} size={{
                  xs: 3
                }}>
                      <Typography style={{
                    fontWeight: 600
                  }}>
                        {nextPayment.CurrentState !== "None" && nextPayment.ccLastFour !== undefined ? nextPayment.ccLastFour : activePaymentMethod.ccLastFour}
                      </Typography>
                    </Grid>
                    <Grid style={{
                  marginLeft: 16,
                  textAlign: "center",
                  marginTop: nextPayment.CurrentState === "None" && multiPayments === false ? 10 : 5
                }} size={{
                  xs: 12
                }}>
                      <Typography style={{
                    fontSize: multiPayments ? 10 : 12
                  }}>
                        {t("home.autoPayProcessDate")}
                      </Typography>
                    </Grid>
                  </> : <>
                    <Grid style={{
                  marginLeft: 16,
                  textAlign: "center",
                  marginTop: showPaymentPastDueTitle === true && nextPayment.CurrentState !== "None" ? -5 : showUpcomingPaymentTitle === true && nextPayment.CurrentState !== "None" ? 5 : 10 //20, // isAutopay === true ? 20 : "default",
                }} size={{
                  xs: 12
                }}>
                      {isAutopay === false && showAttentionNeededTitle === false && (nextPayment.CurrentState === "Undefined" || nextPayment.CurrentState === "None" || nextPayment.paymentDate === undefined || nextPayment.paymentDate === null || moment().isAfter(nextPayment.paidToDate) === false || moment().isSame(nextPayment.paidToDate, "year") && moment().isSame(nextPayment.paidToDate, "month") && moment().isSame(nextPayment.paidToDate, "day")) ? <Typography style={{
                    fontSize: 16
                  }}>
                          {t("home.saveTime")}
                        </Typography> : null}
                      <RouterLink to={{
                    pathname: "payments",
                    paymentProps: {
                      tabId: 2
                    }
                  }}>
                        <CustomAnimatedButton onClick={() => {
                      updateSelectedNav("/payments");
                    }}>
                          {showPaymentPastDueTitle === true && nextPayment.CurrentState !== "None" ? <>
                              <span></span>
                              <span></span>
                              <span></span>
                              <span></span>
                            </> : null}
                          {isAutopay === false && showAttentionNeededTitle === false && (nextPayment.CurrentState === "Undefined" || nextPayment.CurrentState === "None" || nextPayment.paymentDate === undefined || nextPayment.paymentDate === null || moment().isAfter(nextPayment.paidToDate) === false || moment().isSame(nextPayment.paidToDate, "year") && moment().isSame(nextPayment.paidToDate, "month") && moment().isSame(nextPayment.paidToDate, "day")) ? t("home.signUpButton") : t("payments.makePaymentButton")}
                        </CustomAnimatedButton>
                      </RouterLink>
                      {showPaymentPastDueTitle === true && nextPayment.CurrentState !== "None" ? <Typography style={{
                    fontSize: showBalance === true ? 13 : 10,
                    marginTop: -5,
                    color: "#00798c"
                  }}>
                          {t("home.paymentQuote")}
                        </Typography> : null}
                    </Grid>
                  </>}
              </Grid>
            </React.Fragment>;
        })}
      </Carousel>
    </div>
  
    </StyledRoot>;
}
PaymentsCard.propTypes = {
  dashboardInfo: PropTypes.array.isRequired,
  balance: PropTypes.number.isRequired,
  updateSelectedNav: PropTypes.func.isRequired,
  onPaymentChange: PropTypes.func.isRequired,
  carouselIndex: PropTypes.number.isRequired,
  paymentMethod: PropTypes.array.isRequired
};
export default PaymentsCard;
