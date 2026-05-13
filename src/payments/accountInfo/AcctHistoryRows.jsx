import React from "react";
import PropTypes from "prop-types";
import NumberFormat from "react-number-format";
import { useTranslation } from "react-i18next";
import { langConversionHelper } from "@/_helpers";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

const useStyles = makeStyles((theme) => ({
  creditCardHolder: {
    width: 50,
    height: 32,
    border: "1px solid #1c355e",
    borderRadius: 4,
  },
  creditCard: {
    paddingTop: 2,
    width: 46,
    height: 28,
  },
  hideSmItem: { [theme.breakpoints.down('sm')]: { display: "none" } },
  showXsItem: {
    [theme.breakpoints.up("sm")]: { display: "none" },
    [theme.breakpoints.down('sm')]: { fontSize: 14 },
  },
  xsFont: {
    [theme.breakpoints.down('sm')]: { fontSize: 14 },
  },
  alignGridItem: {
    textAlign: "right",
    [theme.breakpoints.only("xl")]: { textAlign: "center" },
    [theme.breakpoints.down('sm')]: { display: "none" },
  },
  xsRowHeight: {
    [theme.breakpoints.up("sm")]: { height: 56 },
    [theme.breakpoints.down('sm')]: { height: 65 },
  },
}));

function AcctHistoryRows({ items, viewClick }) {
  const classes = useStyles();
  const { i18n } = useTranslation();

  return (
    <>
      {items.map(
        (
          {
            transDT,
            transDesc,
            invoiceId,
            invoiceAmt,
            paymentAmt,
            //paymentTypeDesc,
            balance,
            jurId,
          },
          i
        ) => {
          return (
            <div key={i}>
              <Grid
                container
                direction="row"
                alignItems="center"
                className={classes.xsRowHeight}
              >
                <Grid item xs={4} sm={2}>
                  <Typography align={"center"}>
                    {Intl.DateTimeFormat("en-US")
                      .format(new Date(transDT))
                      .toString()}
                  </Typography>
                  <Typography
                    align={"center"}
                    noWrap
                    className={classes.showXsItem}
                  >
                    <a
                      onClick={() => viewClick(jurId, invoiceId)}
                      style={{ color: "blue" }}
                    >
                      {i18n.language.startsWith("en")
                        ? transDesc
                        : langConversionHelper.invoiceTransConversion(
                            transDesc,
                            i18n.language
                          )}
                    </a>
                  </Typography>
                </Grid>
                <Grid item xs={4} className={classes.hideSmItem}>
                  <Typography noWrap align={"center"}>
                    {i18n.language.startsWith("en")
                      ? transDesc
                      : langConversionHelper.invoiceTransConversion(
                          transDesc,
                          i18n.language
                        )}
                  </Typography>
                </Grid>
                <Grid item xs={4} sm={2} align={"center"}>
                  {invoiceAmt === null ? (
                    //This is a payment
                    <Typography>
                      <NumberFormat
                        value={paymentAmt}
                        renderText={(value) => <>$ ({value})</>}
                        displayType={"text"}
                        thousandSeparator={true}
                        decimalScale={2}
                        fixedDecimalScale={true}
                      />
                    </Typography>
                  ) : (
                    //This is an invoice
                    <Typography>
                      <NumberFormat
                        value={invoiceAmt}
                        displayType={"text"}
                        thousandSeparator={true}
                        prefix={"$ "}
                        xs={1}
                        decimalScale={2}
                        fixedDecimalScale={true}
                      />
                    </Typography>
                  )}
                </Grid>
                <Grid
                  item
                  xs={2}
                  align={"center"}
                  className={classes.hideSmItem}
                >
                  <Button
                    size="small"
                    variant="contained"
                    color="secondary"
                    style={{ marginTop: 5, fontWeight: 600 }}
                    onClick={() => viewClick(jurId, invoiceId)}
                  >
                    <PictureAsPdfIcon
                      style={{ marginRight: 5, color: "#d1495b" }}
                    />
                  </Button>
                </Grid>
                {/* <Grid item xs={2} className={classes.hideSmItem}>
                    <Typography align={"center"}>{paymentTypeDesc}</Typography>
                  </Grid> */}
                <Grid item xs={4} sm={2}>
                  {balance < 0 ? (
                    <Typography align={"center"}>
                      <NumberFormat
                        value={balance}
                        renderText={(value) => <>$ ({value})</>}
                        displayType={"text"}
                        thousandSeparator={true}
                        decimalScale={2}
                        fixedDecimalScale={true}
                        allowNegative={false} //gets rid of the - in front of negative number
                      />
                    </Typography>
                  ) : (
                    <Typography align={"center"}>
                      <NumberFormat
                        value={balance}
                        displayType={"text"}
                        thousandSeparator={true}
                        prefix={"$ "}
                        xs={1}
                        decimalScale={2}
                        fixedDecimalScale={true}
                      />
                    </Typography>
                  )}
                </Grid>
              </Grid>
              <Divider style={{ backgroundColor: "rgba(28,53,94,0.5)" }} />
            </div>
          );
        }
      )}
    </>
  );
}

AcctHistoryRows.propTypes = {
  items: PropTypes.array.isRequired,
  user: PropTypes.object.isRequired,
  viewClick: PropTypes.func.isRequired,
};

export default AcctHistoryRows;
