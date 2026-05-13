import React, { useState, useEffect, useRef } from "react";
import NumberFormat from "react-number-format";
import JSPDF from "jspdf";
import "jspdf-autotable";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import { loadAccountHistory } from "../../_redux/actions/paymentActions";
import AcctHistoryRows from "./AcctHistoryRows";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

const RedTextTypography = withStyles({
  root: {
    fontSize: 14,
    color: "#d1495b",
    fontWeight: 600,
    paddingTop: 2,
    paddingLeft: 10,
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    flexGrow: 1,
    [theme.breakpoints.up("sm")]: { paddingTop: theme.spacing(1) },
    [theme.breakpoints.down("sm")]: { paddingTop: theme.spacing(1) },
  },
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(3),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(3),
      padding: theme.spacing(1),
    },
  },
  mainGrids: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(3),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(1),
      paddingRight: theme.spacing(1),
      paddingBottom: theme.spacing(2),
      paddingLeft: theme.spacing(1),
    },
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  headerStyling: {
    backgroundColor: "#1c355e",
    textAlign: "center",
    [theme.breakpoints.up("sm")]: { height: 44 },
    [theme.breakpoints.down("sm")]: { height: 36 },
  },
  typoStyling: {
    color: "#fff",
    [theme.breakpoints.up("sm")]: { fontSize: 20, paddingTop: 7 },
    [theme.breakpoints.down("sm")]: { fontSize: 18, paddingTop: 5 },
  },
  leftBorderStyle: {
    border: "1px solid #ccc",
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    textAlign: "center",
    alignItems: "middle",
    fontWeight: 600,
    fontSize: "large",
    boxShadow: "1px 2px 5px grey",
    paddingTop: 6,
    height: "50px",
    [theme.breakpoints.up("sm")]: {
      width: "150px",
    },
    [theme.breakpoints.down("sm")]: {
      width: "130px",
    },
  },
  rightBorderStyle: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    fontSize: "small",
    fontWeight: 600,
    boxShadow: "1px 2px 5px grey",
    height: "50px",
    [theme.breakpoints.up("sm")]: {
      width: "120px",
    },
    [theme.breakpoints.down("sm")]: {
      width: "100px",
    },
  },
  hideSmItem: { [theme.breakpoints.down("sm")]: { display: "none" } },
  processingNoticeHolder: {
    backgroundColor: "rgb(255,255,255)",
    width: 220,
    height: 50,
    margin: "0 10px 20px",
    borderRadius: 5,
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  },
  ccNotSupported: {
    backgroundColor: "rgb(255,255,255)",
    width: 220,
    height: 100,
    margin: "0 10px 20px",
    borderRadius: 5,
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  },
}));

function AccountInformation({
  user,
  balance,
  acctHistoryRows,
  loadAccountHistory,
  viewInvoice,
  editClick,
  balanceReady,
  franchise,
  isClickAndGoClient,
}) {
  const classes = useStyles();
  const [allowPayment, setAllowPayment] = useState(false);
  const isMountedRef = useRef(null);
  const { t } = useTranslation();

  useEffect(() => {
    isMountedRef.current = true;
    if (acctHistoryRows[0].CurrentState === "Undefined") {
      loadAccountHistory(user.id).catch((error) => {
        console.log("Loading account history failed! " + error);
      });
    }

    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    setAllowPayment(balance === undefined || balance > 0.0);

    if (acctHistoryRows[0].CurrentState === "Undefined") {
      loadAccountHistory(user.id).catch((error) => {
        console.log("Loading account history failed! " + error);
      });
    }
  }, [balance]);

  const handleViewClick = (jurId, invoiceId) => {
    viewInvoice(jurId, invoiceId);
  };
  const exportPDF = () => {
    const unit = "pt";
    const size = "A4"; // Use A1, A2, A3 or A4
    const orientation = "portrait"; // portrait or landscape

    const marginLeft = 40;
    let doc = new JSPDF(orientation, unit, size);

    doc.setFontSize(15);

    const title = "Account History";
    const headers = [["Date", "Description", "Amount", "Balance"]]; // [["Date", "Description", "Amount", "Payment", "Balance"]];
    let img = new Image();
    img.src = "./src/_images/LogoLimited.png";
    const data = acctHistoryRows.map((rows) => [
      rows.transDT,
      rows.transDesc,
      rows.invoiceAmt === null
        ? "$ (" + parseFloat(rows.paymentAmt).toFixed(2) + ")"
        : "$ " + parseFloat(rows.invoiceAmt).toFixed(2),
      //rows.paymentTypeDesc,
      rows.balance < 0
        ? "$ (" + parseFloat(rows.balance).toFixed(2) + ")"
        : "$ " + parseFloat(rows.balance).toFixed(2),
    ]);

    let content = {
      startY: 100,
      head: headers,
      body: data,
    };

    JSPDF.autoTableSetDefaults({
      headStyles: { fillColor: [28, 53, 94] },
    });
    doc.addImage(img, "png", marginLeft, 20, 168, 34);
    doc.text(title, marginLeft, 80);
    doc.autoTable(content);
    doc.save("AccountHistory.pdf");
  };

  return (
    <div className={classes.root}>
      <Grid container direction="column">
        <Grid item className={classes.mainGrids}>
          <Typography className={classes.cardHeader}>
            {t("payments.accountBalance")}
          </Typography>

          {balanceReady === true ? (
            <Grid container>
              <Grid
                item
                className={classes.leftBorderStyle}
                style={franchise === true ? { borderRadius: 5 } : {}}
              >
                {balance === undefined ? (
                  <NumberFormat
                    style={{ lineHeight: 2 }}
                    value={0}
                    displayType={"text"}
                    thousandSeparator={true}
                    prefix={"$ "}
                    decimalScale={2}
                    fixedDecimalScale={true}
                  />
                ) : balance < 0 ? (
                  <NumberFormat
                    value={balance}
                    renderText={(value) => <>$ ({value})</>}
                    displayType={"text"}
                    thousandSeparator={true}
                    decimalScale={2}
                    fixedDecimalScale={true}
                    allowNegative={false} //gets rid of the - in front of negative number
                  />
                ) : balance === 0 ? (
                  <NumberFormat
                    style={{ lineHeight: 2, color: "green" }}
                    value={balance}
                    displayType={"text"}
                    thousandSeparator={true}
                    prefix={"$ "}
                    decimalScale={2}
                    fixedDecimalScale={true}
                  />
                ) : (
                  <NumberFormat
                    style={{ lineHeight: 2, color: "red" }}
                    value={balance}
                    displayType={"text"}
                    thousandSeparator={true}
                    prefix={"$ "}
                    decimalScale={2}
                    fixedDecimalScale={true}
                  />
                )}
              </Grid>
              {franchise || isClickAndGoClient ? null : (
                <Grid item>
                  <Button
                    size="medium"
                    variant="contained"
                    color="primary"
                    disabled={
                      allowPayment === false || user.ccEnabled === false
                    }
                    className={classes.rightBorderStyle}
                    onClick={() => editClick("Payment", null)}
                  >
                    {t("payments.makePaymentButton")}
                  </Button>
                </Grid>
              )}
              {user.ccEnabled === true ? null : (
                <Grid item className={classes.ccNotSupported}>
                  <RedTextTypography>
                    {t("payments.ccNotSupported")}
                  </RedTextTypography>
                </Grid>
              )}
            </Grid>
          ) : (
            <Grid item className={classes.processingNoticeHolder}>
              <RedTextTypography>
                {t("payments.acctBalMessage1")}
              </RedTextTypography>
              <RedTextTypography>
                {t("payments.acctBalMessage2")}
              </RedTextTypography>
            </Grid>
          )}
        </Grid>
        <Grid item className={classes.mainGrids}>
          <Typography className={classes.cardHeader}>
            {t("payments.accountHistory")}
          </Typography>
          {acctHistoryRows === undefined ||
          acctHistoryRows[0].CurrentState === "Undefined" ||
          acctHistoryRows[0].CurrentState === "None" ||
          acctHistoryRows.length === 0 ? null : (
            <>
              <Grid container className={classes.headerStyling}>
                <Grid item xs={4} sm={2}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("payments.dateHeader")}
                  </Typography>
                </Grid>
                <Grid item xs={4} className={classes.hideSmItem}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("payments.descHeader")}
                  </Typography>
                </Grid>
                <Grid item xs={4} sm={2}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("payments.amountHeader")}
                  </Typography>
                </Grid>
                <Grid item xs={2} className={classes.hideSmItem}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("payments.invoiceHeader")}
                  </Typography>
                </Grid>
                <Grid item xs={4} sm={2}>
                  <Typography color="secondary" className={classes.typoStyling}>
                    {t("payments.balanceHeader")}
                  </Typography>
                </Grid>
              </Grid>
              <AcctHistoryRows
                items={acctHistoryRows}
                viewClick={handleViewClick}
                user={user}
              />
              <Grid container justifyContent="center">
                <Button
                  size="small"
                  variant="contained"
                  color="secondary"
                  style={{ marginTop: 15, fontWeight: 600, height: 45 }}
                  onClick={exportPDF}
                >
                  <PictureAsPdfIcon
                    style={{ marginRight: 5, color: "#d1495b" }}
                  />
                  {t("payments.transHistory")}
                </Button>
              </Grid>
            </>
          )}
        </Grid>
      </Grid>
    </div>
  );
}

AccountInformation.propTypes = {
  user: PropTypes.object.isRequired,
  balance: PropTypes.number,
  acctHistoryRows: PropTypes.array.isRequired,
  loadAccountHistory: PropTypes.func.isRequired,
  viewInvoice: PropTypes.func.isRequired,
  editClick: PropTypes.func.isRequired,
  balanceReady: PropTypes.bool.isRequired,
  franchise: PropTypes.bool,
  isClickAndGoClient: PropTypes.bool,
};

function mapStateToProps(state) {
  return {
    accountHistory: state.accountHistory,
  };
}

const mapDispatchToProps = {
  loadAccountHistory,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccountInformation);
