import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import NumberFormat from "react-number-format";
import Cookies from "universal-cookie";
import moment from "moment-timezone";
import { useTranslation } from "react-i18next";
import { SaveLoader, ConfirmationDialog } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import { green } from "@mui/material/colors";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Radio from "@mui/material/Radio";
import InputAdornment from "@mui/material/InputAdornment";
import FormControl from "@mui/material/FormControl";
import Input from "@mui/material/Input";
import Paper from "@mui/material/Paper";

import CloseIcon from "@mui/icons-material/Close";

const CustomButton = withStyles({
  root: {
    minWidth: 10,
    borderRadius: 5,
    backgroundColor: "#d1495b",
    color: "#fff",
    "&:hover": {
      backgroundColor: "#d1495b",
    },
  },
})(Button);

const GreenRadio = withStyles({
  root: {
    color: green[400],
    "&$checked": {
      color: green[600],
    },
  },
  checked: {},
})((props) => <Radio color="default" {...props} />);

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
  },
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
  },
  input: {
    padding: "2px 5px",
  },
  margin: {
    margin: theme.spacing(1),
  },
  mainGrids: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(2),
    },
    [theme.breakpoints.down("sm")]: {
      padding: theme.spacing(1),
    },
  },
  titleTypo: {
    fontWeight: 600,
    alignContent: "center",
    alignItems: "center",
    [theme.breakpoints.up("sm")]: { fontSize: 24 },
    [theme.breakpoints.down("sm")]: { fontSize: 16, paddingTop: 15 },
  },
}));

function MakeAPayment({
  user,
  balance,
  paymentMethods,
  createPayment,
  editCancel,
}) {
  const classes = useStyles();
  const cookies = new Cookies();
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [paymentMethodText, setPaymentMethodText] = useState("");
  const [amountType, setAmountType] = useState("Balance");
  const [otherAmt, setOtherAmt] = useState("0.00");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState();
  const [notifyAlert, setNotifyAlert] = useState();
  const { t } = useTranslation();

  const handlePymtMethodChange = (event) => {
    setPaymentMethodId(event.target.value);
    setPaymentMethodText(event.currentTarget.textContent);
  };

  const handleRadioChange = (event) => {
    if (event.target.value === "Balance") setOtherAmt("");
    setAmountType(event.target.value);
  };

  const handleOtherAmtChange = (event) => {
    setAmountType("OtherAmt");
    setOtherAmt(event.target.value);
  };

  const handleNotifyMessage = () => {
    let amount =
      amountType === "Balance" ? parseFloat(balance) : parseFloat(otherAmt);

    //Create our cookie to show a payment being processed
    //Add 2 minute padding for payment to process incase of refresh
    cookies.set("lifesaferPayment", parseFloat(balance) - parseFloat(amount), {
      path: "/",
      sameSite: "strict",
      expires: new Date(moment().add(2, "m").format()),
    });

    let message =
      t("payments.confirmMessagePart1") +
      paymentMethodText +
      t("payments.confirmMessagePart2") +
      (amountType === "Balance"
        ? balance?.toFixed(2)
        : (otherAmt * 1)?.toFixed(2));
    let alert = t("payments.confirmAlert");
    setNotifyMessage(message);
    setNotifyAlert(alert);
  };

  const cancelNotifyMessage = () => {
    // Clear cookie since we didn't start the payment process
    cookies.remove("lifesaferPayment", { path: "/" });
  };

  const handlePayment = () => {
    setSubmitting(true);
    let amount =
      amountType === "Balance" ? parseFloat(balance) : parseFloat(otherAmt);

    let paymentData = {
      clientID: user.clientID,
      locationID: user.locationID,
      jurisdictionID: user.jurisdictionID,
      recurringPaymentCardID: paymentMethodId,
      brandID: 1, // Defaulted to LifeSafer
      chargeAmount: amount,
    };

    createPayment(paymentData);
    setSubmitting(false);
    editCancel();
  };

  useEffect(() => {
    setAmountType("Balance");
    //Find and select the first Active payment method
    if (
      paymentMethods[0].CurrentState !== "Undefined" &&
      paymentMethods[0].CurrentState !== "None"
    ) {
      let activePymtMethods = paymentMethods.filter(
        (x) =>
          x.CreditCardStatus === "Active" ||
          x.CreditCardStatus === "OnFile" ||
          x.CreditCardStatus === 5 //OnFile
      );

      if (activePymtMethods.length > 0) {
        let pymtMthTxt =
          activePymtMethods[0].cardType +
          " " +
          t("home.endingIn") +
          " " +
          activePymtMethods[0].ccLastFour;

        setPaymentMethodId(activePymtMethods[0].recurringPaymentCardID);
        setPaymentMethodText(pymtMthTxt);
      }
    }
  }, []);

  return (
    <div className={classes.root}>
      <Grid
        container
        direction="row"
        item
        xs={12}
        className={classes.mainGrids}
      >
        <Grid container direction="column">
          <Grid
            container
            direction="row"
            style={{ paddingTop: 5, paddingBottom: 5 }}
          >
            <Grid item xs={10} sm={10}>
              <Typography className={classes.titleTypo}>
                {t("payments.selectPaymentMethod")}:
              </Typography>
            </Grid>
            <Grid item xs={2} sm={2}>
              <CustomButton
                variant="contained"
                startIcon={
                  <CloseIcon style={{ fontSize: "1.5em", marginLeft: 13 }} />
                }
                style={{ width: 36, height: 36 }}
                onClick={() => editCancel()}
              />
            </Grid>
          </Grid>
          <Grid item style={{ paddingTop: 5, paddingBottom: 5 }}>
            <TextField
              id="ddPaymentMethod"
              select
              size="small"
              value={paymentMethodId}
              text={paymentMethodText}
              onChange={handlePymtMethodChange}
              variant="outlined"
              style={{ width: 300 }}
              margin="dense" //sets control size to a smaller height
              label="Payment Method"
            >
              {paymentMethods
                .filter(
                  (x) =>
                    x.CreditCardStatus === "Active" ||
                    //x.CreditCardStatus === "Inactive" ||
                    x.CreditCardStatus === "OnFile" ||
                    x.CreditCardStatus === 5 //OnFile
                )
                .map((option) => (
                  <MenuItem
                    key={option.recurringPaymentCardID}
                    value={option.recurringPaymentCardID}
                    id={option.id}
                  >
                    {option.cardType} {t("home.endingIn")} {option.ccLastFour}
                  </MenuItem>
                ))}
            </TextField>
          </Grid>
          <Grid item style={{ paddingTop: 5, paddingBottom: 5 }}>
            <Typography className={classes.titleTypo}>
              {t("payments.selectPaymentAmount")}:
            </Typography>
          </Grid>
          <Grid item style={{ paddingTop: 5, paddingBottom: 5 }}>
            <Paper elevation={2} style={{ height: 56, width: 300 }}>
              <Grid
                container
                style={{ height: 56, width: 300 }}
                alignItems="center"
                direction="row"
              >
                <GreenRadio
                  checked={amountType === "Balance"}
                  onChange={handleRadioChange}
                  value={"Balance"}
                  inputProps={{ "aria-label": "Balance" }}
                />
                <Typography align={"center"} style={{ marginLeft: 5 }}>
                  {balance < 0 ? (
                    <NumberFormat
                      value={balance}
                      renderText={(value) => (
                        <>
                          {t("payments.accountBalance")}: $ ({value})
                        </>
                      )}
                      displayType={"text"}
                      thousandSeparator={true}
                      prefix={""}
                      decimalScale={2}
                      fixedDecimalScale={true}
                      allowNegative={false} //gets rid of the - in front of negative number
                    />
                  ) : (
                    <NumberFormat
                      value={balance}
                      displayType={"text"}
                      thousandSeparator={true}
                      prefix={t("payments.accountBalance") + ": $ "}
                      xs={1}
                      decimalScale={2}
                      fixedDecimalScale={true}
                    />
                  )}
                </Typography>
              </Grid>
            </Paper>
          </Grid>
          <Grid style={{ paddingTop: 5, paddingBottom: 5 }}>
            <Paper elevation={2} style={{ height: 56, width: 300 }}>
              <Grid
                container
                alignItems="center"
                direction="row"
                style={{ height: 56, width: 300 }}
              >
                <GreenRadio
                  checked={amountType === "OtherAmt"}
                  onChange={handleRadioChange}
                  value={"OtherAmt"}
                  inputProps={{ "aria-label": "OtherAmt" }}
                />
                <Typography>{t("payments.otherAmount")}: </Typography>
                <FormControl
                  style={{ maxWidth: 120 }}
                  className={classes.margin}
                  variant="outlined"
                >
                  <Input
                    id="otherAmtTxt"
                    value={otherAmt}
                    onChange={handleOtherAmtChange}
                    startAdornment={
                      <InputAdornment position="start">$</InputAdornment>
                    }
                    // labelWidth={0}
                    margin="dense"
                    onInput={(e) => {
                      e.target.value = parseFloat(
                        e.target.value
                          .replace(/(.*){1}/, "0$1")
                          .replace(/[^\d]/g, "")
                          .replace(/(\d\d?)$/, ".$1")
                      )?.toFixed(2);
                      if (e.target.value > balance) {
                        e.target.value = balance;
                      }
                    }}
                    error={
                      amountType === "OtherAmt" &&
                      (otherAmt === "" || otherAmt === "0.00")
                    }
                  />
                </FormControl>
              </Grid>
            </Paper>
          </Grid>
          <Grid item style={{ paddingTop: 5, paddingBottom: 5 }}>
            <Grid container direction="row" justifyContent="flex-start">
              {submitting === false ? (
                <Grid item style={{ paddingTop: 15, paddingLeft: 100 }}>
                  <Button
                    size="medium"
                    variant="contained"
                    color="primary"
                    style={{ width: 100, height: 40 }}
                    disabled={
                      submitting ||
                      (amountType === "OtherAmt" &&
                        (otherAmt === "" || otherAmt === "0.00")) ||
                      balance <= 0
                    }
                    className={classes.submit}
                    onClick={() => {
                      handleNotifyMessage();
                      setConfirmOpen(true);
                    }}
                  >
                    {t("payments.submitButton")}
                  </Button>
                  <ConfirmationDialog
                    title={t("payments.confirmation")}
                    open={confirmOpen}
                    setOpen={setConfirmOpen}
                    onConfirm={() => handlePayment()}
                    onCancel={() => cancelNotifyMessage()}
                    alert={notifyAlert}
                  >
                    {notifyMessage}
                  </ConfirmationDialog>
                </Grid>
              ) : (
                <Grid item style={{ padding: 5 }}>
                  <SaveLoader />
                </Grid>
              )}
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </div>
  );
}

MakeAPayment.propTypes = {
  user: PropTypes.object.isRequired,
  balance: PropTypes.number,
  createPayment: PropTypes.func.isRequired,
  editCancel: PropTypes.func.isRequired,
  filter: PropTypes.func,
  paymentMethods: PropTypes.array.isRequired,
};

export default MakeAPayment;
