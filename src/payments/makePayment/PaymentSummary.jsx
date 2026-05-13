import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import NumberFormat from "react-number-format";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { connect } from "react-redux";
import {
  Typography,
  Button,
  Paper,
  Grid,
  MenuItem,
  Select,
  Box,
  useMediaQuery,
  Dialog,
  Divider,
} from "@mui/material";
import { makeStyles, useTheme, withStyles } from "@mui/styles";
import { TimeLoader } from "@/_components";
import { langConversionHelper } from "@/_helpers";
import InfoIcon from '@mui/icons-material/Info';

import {
  createPayment,
  createInvoicePayment,
  getInvoiceEstimateSummary,
  createAsanaTicket,
} from "../../_redux/actions/paymentActions";

const CalculatingTypography = withStyles({
  root: {
    fontSize: 14,
    color: "#1c355e",
    fontWeight: 600,
    paddingTop: 2,
    paddingLeft: 10,
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  entireDialogPaper: {
    borderRadius: 0,
  },
  dialogPaper: {
    padding: theme.spacing(2),
    textAlign: "center",
    width: 340,
    borderRadius: 0,
  },
  divideMe: {
    marginTop: 10,
    marginBottom: 10,
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    maxWidth: 600,
    borderRadius: 4,
    border: "1px solid rgba(0, 0, 0, .125)",
    marginTop: 50,
  },
  paymentPaper: {
    padding: theme.spacing(4),
    textAlign: "left",
    maxWidth: 600,
    borderRadius: 4,
    border: "1px solid rgba(0, 0, 0, .125)",
    marginTop: 50,
  },
  summaryHeader: {
    variant: "h1",
    fontWeight: 600,
    color: "#00175a",
    display: "flex",
    justifyContent: "center",
  },
  paymentHeader: {
    variant: "h6",
    fontWeight: 600,
    color: "#00175a",
    display: "flex",
    justifyContent: "center",
  },
  cardHeader: {
    fontSize: 20,
    marginTop: 55,
    fontWeight: 600,
  },

   modalpaper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 320,
    width: 320,
  },
   modalcardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    textAlign:"left",
  },
   modalcustomIconNoAppt: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1,
  },
   modalcustomTypoNoAppt: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -190,
  },
}));

function PaymentSummary({
  user,
  vehicle,
  daysQty,
  shipping,
  paymentMethods,
  apptType,
  createPayment,
  createInvoicePayment,
  getInvoiceEstimateSummary,
  createAsanaTicket,
  setTab,
  setLoadingTime,
  loadingTime,
  userInfo,
  isClickAndGoClient,
}) {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isSmall = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const [paymentMethod, setPaymentMethod] = useState("");
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [loadingReason, setLoadingReason] = useState("");
  const [summaryRows, setSummaryRows] = useState([]);
  const [paymentMethodsArr, setPaymentMethodsArr] = useState([]);
  const [clickPaymentMethod, setClickPaymentMethod] = useState(false);
  const [totalDueAmount, setTotalDueAmount] = useState(null)

  const StyledText = ({ text, isXtraSmall }) => (
    <strong
      style={{
        textDecoration: "underline",
        fontSize: isXtraSmall ? "10px" : "16px",
      }}
    >
      {text}
    </strong>
  );

  const GridItem = ({ xs, children, isXtraSmall }) => (
    <Grid item xs={xs} style={{ fontSize: isXtraSmall ? "10px" : "16px" }}>
      {children}
    </Grid>
  );

  useEffect(() => {
    let requestData = {
      vehicleId: vehicle.vehicleId,
      clientId: user.clientID,
      locationId: user.locationID,
      jurisdictionId: user.jurisdictionID,
      serviceId: apptType === "calibration" || !isClickAndGoClient ? 4 : 20,
      dayQuantity:
        !isClickAndGoClient || apptType === "calibration" ? daysQty : 1,
      expedientShipping: (shipping === "expedient_shipping").toString(),
      earlyService: isClickAndGoClient ? daysQty === 30 : false,
    };

    getInvoiceEstimateSummary(requestData)
      .then((data) => {
        setInvoiceItems(data?.fees);
        setSummaryRows([
          { label: "taxableAmount", value: data.taxableAmount },
          { label: "tax", value: data.tax },
          {
            label: "nonTaxableAmount",
            value: data.nonTaxableAmount,
          },
          { label: "totalNewCharges", value: data.totalNew },
          {
            label: "priorAccountBalance",
            value: data.priorBalance,
          },
          {
            label: "totalAmountDueNow",
            value: data.totalAmount,
          },
        ]);
        setLoadingTime(false);
        setTotalDueAmount(data.totalAmount)
      })
      .catch((error) => {
        console.log("Loading invoice estimate summary failed! " + error);
      });

    if (
      paymentMethods[0].CurrentState !== "Undefined" &&
      paymentMethods[0].CurrentState !== "None"
    ) {
      let activePymtMethods = paymentMethods.filter(
        (x) =>
          x.CreditCardStatus === "Active" || x.CreditCardStatus === "OnFile"
      );

      const tempPaymentMethodsArr = [];

      if (activePymtMethods.length > 0) {
        activePymtMethods.map((activePymtMethod) => {
          let pymtMthTxt =
            activePymtMethod.cardType +
            " " +
            t("home.endingIn") +
            " " +
            activePymtMethod.ccLastFour;

          tempPaymentMethodsArr.push({
            pymtMthTxt: pymtMthTxt,
            id: activePymtMethod.recurringPaymentCardID,
          });
        });
      }

      setPaymentMethodsArr([...tempPaymentMethodsArr]);
    }
  }, []);

  const handlePaymentMethodChange = (event) => {
    setPaymentMethod(event.target.value);
  };

  const handlePaymentMethodClick = () => {
    setLoadingReason("Payment");
    setLoadingTime(true);
    const requestData = {
      vehicleID: vehicle.vehicleId,
      clientID: user.clientID,
      locationID: user.locationID,
      jurisdictionID: user.jurisdictionID,
      serviceID: apptType === "calibration" || !isClickAndGoClient ? 4 : 20,
      dayQuantity: !isClickAndGoClient || apptType === "calibration" ? daysQty : 1,
      expedientShipping: shipping === "expedient_shipping",
      earlyService: isClickAndGoClient ? daysQty === 30 : false,
      totalExpectedAmount: summaryRows[5].value,
      recurringPaymentCardID: paymentMethod,
    };

    const makePaymentData = {
      clientID: user.clientID,
      locationID: user.locationID,
      jurisdictionID: user.jurisdictionID,
      recurringPaymentCardID: paymentMethod,
      brandID: 1,
      chargeAmount: summaryRows[5].value,
    };

    const paymentRequest = isClickAndGoClient
      ? createInvoicePayment(requestData)
      : createPayment(makePaymentData);

    paymentRequest
      .then((res) => {
        if (isClickAndGoClient) {
          const requestDataForAsanaTicket = {
            clientID: requestData.clientID,
            vehicleID: requestData.vehicleID,
            serviceID: requestData.serviceID,
            addrLine1: userInfo.homeAddress1,
            addrLine2: userInfo.homeAddress2,
            city: userInfo.city,
            state: userInfo.state,
            zipCode: userInfo.zip,
            authCode: res?.authCode,
          };

          createAsanaTicket(requestDataForAsanaTicket)
            .then(() => { })
            .catch(() => { })
            .finally(() => {
              toast.success(t("payments.thankyouPayment"));
              setLoadingTime(false);
              setTab(0);
              window.location.reload();
            });
        } else {
          toast.success(t("payments.thankyouPayment"));
          setLoadingTime(false);
          setTab(0);
          window.location.reload();
        }
      })
      .catch(() => {
        toast.error(t("payments.failurePayment"), {
          autoClose: false,
        });
        setClickPaymentMethod(false);
        setLoadingReason("");
        setLoadingTime(false);
      });
  };

  const SummaryRow = ({ label, value }) => (
    <>
      <Grid
        item
        xs={6}
        sx={{ textAlign: "left", fontSize: isXtraSmall ? "10px" : "16px" }}
      >
        {label === "totalAmountDueNow" ? (
          <strong>{t(`payments.${label}`)}</strong>
        ) : (
          t(`payments.${label}`)
        )}
      </Grid>
      <Grid
        item
        xs={6}
        sx={{
          textAlign: "right",
          fontSize: isXtraSmall ? "10px" : "16px",
          borderBottom:
            label === "nonTaxableAmount" || label === "priorAccountBalance"
              ? "solid 2px"
              : "0",
        }}
      >
        <NumberFormat
          value={value}
          displayType={"text"}
          thousandSeparator={true}
          prefix={"$ "}
          xs={1}
          decimalScale={2}
          fixedDecimalScale={true}
        />
      </Grid>
    </>
  );

  return (
    <>
      <Dialog
        open={loadingTime}
        onClose={() => setLoadingTime(false)}
        aria-labelledby="calculating-overlay"
        classes={{ paper: classes.entireDialogPaper }}
      >
        <Grid container direction="column">
          <Grid item>
            <Paper className={classes.dialogPaper} elevation={0}>
              <Grid container direction="column">
                <Grid item>
                  <CalculatingTypography>
                    {loadingReason === "Payment"
                      ? t("payments.processingPayment")
                      : t("payments.calculatingPayment")}
                  </CalculatingTypography>
                </Grid>
                <Divider className={classes.divideMe} />
                <Grid
                  item
                  style={{
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <TimeLoader />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Dialog>

      {loadingTime ? null : (
        <>
          <Grid container sx={{ padding: "0 30px" }}>
            <Grid item xs={12} md={7}>
              <Paper className={classes.paper}>
                <Typography
                  variant="h6"
                  gutterBottom
                  className={classes.summaryHeader}
                  sx={{ fontSize: isXtraSmall ? "16px" : "20px" }}
                >
                  {t("payments.paymentSummary")}
                </Typography>
                <Grid container>
                  <Grid item xs={3}>
                    <StyledText
                      text={t("payments.quantity")}
                      isXtraSmall={isXtraSmall}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <StyledText
                      text={t("payments.item")}
                      isXtraSmall={isXtraSmall}
                    />
                  </Grid>
                  <Grid item xs={3}>
                    <StyledText
                      text={t("payments.unitPrice")}
                      isXtraSmall={isXtraSmall}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <StyledText
                      text={t("payments.amount")}
                      isXtraSmall={isXtraSmall}
                    />
                  </Grid>
                  {invoiceItems.map((item, index) => (
                    <React.Fragment key={index}>
                      <GridItem xs={3} isXtraSmall={isXtraSmall}>
                        {item.quantity}
                      </GridItem>

                      <GridItem xs={4} isXtraSmall={isXtraSmall}>
                        {item.description.length
                          ? langConversionHelper.paymentSummaryFeeTransConversion(
                            item.description,
                            i18n.language.slice(0, 2)
                          )
                          : ""}
                      </GridItem>

                      <GridItem xs={3} isXtraSmall={isXtraSmall}>
                        <NumberFormat
                          value={item.unitPrice}
                          displayType={"text"}
                          thousandSeparator={true}
                          prefix={"$ "}
                          xs={1}
                          decimalScale={2}
                          fixedDecimalScale={true}
                        />
                      </GridItem>
                      <GridItem xs={2} isXtraSmall={isXtraSmall}>
                        <NumberFormat
                          value={item.amount}
                          displayType={"text"}
                          thousandSeparator={true}
                          prefix={"$ "}
                          xs={1}
                          decimalScale={2}
                          fixedDecimalScale={true}
                        />
                      </GridItem>
                    </React.Fragment>
                  ))}
                </Grid>
                <Box mt={2}>
                  <Grid
                    container
                    sx={{
                      padding: isXtraSmall
                        ? "0 20px"
                        : isSmall
                          ? "0 40px"
                          : "0 100px",
                    }}
                  >
                    {summaryRows.map((row, index) => (
                      <SummaryRow
                        key={index}
                        label={row.label}
                        value={row.value}
                      />
                    ))}
                  </Grid>
                </Box>
              </Paper>
            </Grid>

            <Grid
              item
              xs={12}
              md={5}
              sx={{
                paddingLeft: isXtraSmall ? 0 : "20px",
              }}
            >
              {totalDueAmount <= 0?(
                <>
                 <Paper className={classes. modalpaper} elevation={2} sx={{ marginTop:"50px" }}>
                <Grid container direction="column">
                  <Grid item>
                    <Typography className={classes.modalcardHeader}>
                      {t("payments.information")}
                    </Typography>
                  </Grid>
                  <Grid item style={{ textAlign: "center" }}>
                    <InfoIcon
                      className={classes.modalcustomIconNoAppt}
                    />
                    <Typography className={classes.modalcustomTypoNoAppt}>
                      {t("payments.contactMessage")}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
              </>
              ):(
                <>
              <Paper className={classes.paymentPaper}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    className={classes.paymentHeader}
                    sx={{ fontSize: isXtraSmall ? "10px" : "16px" }}
                  >
                    {t("payments.selectPaymentMethod")}:
                  </Typography>

                  <Grid style={{ paddingTop: 0 }}>
                    <Select
                      variant="outlined"
                      value={paymentMethod}
                      onChange={(e) => handlePaymentMethodChange(e)}
                      margin="dense"
                      sx={{
                        ".MuiSelect-select": {
                          width: "100%",
                        },
                        "&.MuiInputBase-root": {
                          width: "100%",
                          height: isXtraSmall
                            ? "30px"
                            : isSmall
                              ? "40px"
                              : "50px",
                        },
                      }}
                    >
                      {paymentMethodsArr.length > 0
                        ? paymentMethodsArr.map((method, key) => (
                          <MenuItem value={method.id} key={key}>
                            {method.pymtMthTxt}
                          </MenuItem>
                        ))
                        : null}
                    </Select>
                  </Grid>

                  <Grid
                    style={{
                      paddingTop: 20,
                      textAlign: "center",
                    }}
                  >
                    <Button
                      size="medium"
                      variant="contained"
                      style={{
                        width: 150,
                        height: isXtraSmall ? 30 : 40,
                        fontSize: isXtraSmall ? "10px" : "14px",
                      }}
                      onClick={() => {
                        handlePaymentMethodClick();
                        setClickPaymentMethod(true);
                      }}
                      disabled={!paymentMethod || clickPaymentMethod || totalDueAmount <= 0}
                    >
                      {t("payments.makePaymentInPayment")}
                    </Button>
                  </Grid>
                </Paper>
                </>
              )}
            
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}

PaymentSummary.propTypes = {
  user: PropTypes.object.isRequired,
  userInfo: PropTypes.object,
  vehicle: PropTypes.object.isRequired,
  paymentMethods: PropTypes.array.isRequired,
  daysQty: PropTypes.number.isRequired,
  shipping: PropTypes.string.isRequired,
  text: PropTypes.string,
  apptType: PropTypes.string.isRequired,
  createPayment: PropTypes.func.isRequired,
  createInvoicePayment: PropTypes.func.isRequired,
  getInvoiceEstimateSummary: PropTypes.func.isRequired,
  createAsanaTicket: PropTypes.func.isRequired,
  setTab: PropTypes.func.isRequired,
  setLoadingTime: PropTypes.func.isRequired,
  loadingTime: PropTypes.bool,
  isClickAndGoClient: PropTypes.bool,
  label: PropTypes.string,
  value: PropTypes.number,
  xs: PropTypes.number,
  isXtraSmall: PropTypes.bool,
  children: PropTypes.func,
};

const mapDispatchToProps = {
  createPayment,
  createInvoicePayment,
  getInvoiceEstimateSummary,
  createAsanaTicket,
};

export default connect(null, mapDispatchToProps)(PaymentSummary);
