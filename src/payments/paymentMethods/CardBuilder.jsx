import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { CreditCardSwitch, ConfirmationDialog } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import { green } from "@mui/material/colors";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Radio from "@mui/material/Radio";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

import InfoIcon from "@mui/icons-material/Info";

const GreenRadio = withStyles({
  root: {
    color: green[400],
    "&$checked": {
      color: green[600],
    },
  },
  checked: {},
})((props) => <Radio color="default" {...props} />);

const RedTextTypography = withStyles({
  root: {
    fontSize: 16,
    color: "#d1495b",
    fontWeight: 600,
    fontStyle: "italic",
  },
})(Typography);

const WhiteTextTypography = withStyles({
  root: {
    fontSize: 14,
    color: "#fff",
    fontWeight: 400,
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  paper: {
    padding: 10,
    height: 360,
    width: 320,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
  },
  cardHolder: {
    height: 168,
    width: 300,
    borderRadius: 10,
  },
  creditCardHolder: {
    width: 50,
    height: 32,
    border: "1px solid #1c355e",
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  creditCard: {
    paddingTop: 2,
    paddingLeft: 2,
    width: 46,
    height: 28,
  },
  creditCardChip: {
    marginLeft: 24,
    height: 36,
    width: 48,
  },
  creditCardName: {
    fontWeight: 700,
    color: "#111",
    textShadow: "1px 1px 2px rgba(0,0,0,0.3)",
    paddingTop: 6,
    paddingLeft: 24,
  },
  creditCardLast4Holder: {
    marginLeft: 24,
    backgroundColor: "rgba(255,255,255,0.7)",
    height: 32,
    borderRadius: 3,
    border: "solid 1px rgba(28,53,94,0.3)",
  },
  creditCardLast4: {
    fontWeight: 600,
    fontSize: 20,
    paddingLeft: 12,
    color: "#1c355e",
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      margin: 24,
    },
    [theme.breakpoints.down("sm")]: {
      marginBottom: 24,
    },
  },
  autoPayTooltip: {
    width: 300,
    height: 130,
  },
}));

function getRandomImage(imgAr) {
  let path = "./src/_images/CreditCards/"; // default path here
  let num = Math.floor(Math.random() * imgAr.length);
  let img = imgAr[num];
  let imgStr = '"' + path + img + '"';
  return imgStr;
}

function CardBuilder({
  user,
  cardItems,
  name,
  deletePaymentMethod,
  defaultPaymentMethod,
  saveBillingDaysUpdate,
  editClick,
  profile,
}) {
  const classes = useStyles();
  const [selectedValue, setSelectedValue] = useState(0);
  const [cardBackground, setCardBackground] = useState();
  const [billingDays, setBillingDays] = useState({});
  const [cardInfo, setCardInfo] = useState();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    //Set up the credit card background and the initial radio button selection
    let imagesArray = [
      "CreditCard_Blue.png",
      "CreditCard_Yellow.png",
      "CreditCard_Green.png",
      //"CreditCard_Red.png",
    ];
    setCardBackground(getRandomImage(imagesArray));

    let filteredCards = cardItems.filter(
      (x) => x.CreditCardStatus === "Active"
    ); //Find the active card (if one)

    if (filteredCards.length > 0) setSelectedValue(filteredCards[0].ccLastFour);

    {
      cardItems.map((cardItem) => {
        setBillingDays((prev) => ({
          ...prev,
          [cardItem.ccLastFour + "BillingDays"]: cardItem.billingDays,
        }));
      });
    }
  }, []);

  useEffect(() => {
    let filteredCards = cardItems.filter(
      (x) => x.CreditCardStatus === "Active"
    ); //Find the active card (if one)

    if (filteredCards.length > 0) setSelectedValue(filteredCards[0].ccLastFour);

    {
      cardItems.map((cardItem) => {
        setBillingDays((prev) => ({
          ...prev,
          [cardItem.ccLastFour + "BillingDays"]: cardItem.billingDays,
        }));
      });
    }
  }, [cardItems]);

  const handleRadioChange = (event) => {
    // 1. Get the card that was selected
    let deselectedCard = cardItems.filter(
      (x) => x.ccLastFour === selectedValue
    );
    // 2. Update the card that is selected
    setSelectedValue(event.target.value);
    let selectedCard = cardItems.filter(
      (x) => x.ccLastFour === event.target.value
    );

    defaultPaymentMethod(deselectedCard, selectedCard);
  };

  const handleDelete = (id) => {
    let selectedCard = cardItems.filter((x) => x.ccLastFour === id);
    if (selectedCard[0].CreditCardStatus === "Active") setSelectedValue(0);
    deletePaymentMethod(selectedCard);
  };

  const handleBillingDaysChange = (event) => {
    // 1. Get the card that was selected
    let last4 = event.target.name.slice(0, 4);
    let selectedCard = cardItems.filter((x) => x.ccLastFour === last4);
    let newBillingDays = event.target.value;

    // 2. Update the card that was selected
    setBillingDays((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));

    // 3. Update the billing days
    saveBillingDaysUpdate(selectedCard, newBillingDays);
  };

  return (
    <>
      {cardItems.map((cardItem, index) => {
        let cardShadow = "0 4px 10px rgba(0,0,0,0.3)";
        {
          cardItem.CreditCardStatus === "Rejected"
            ? (cardShadow = "0 6px 12px rgba(209,73,91,0.9)")
            : null;
        }

        let nameVal = cardItem.ccLastFour + "BillingDays";
        let selectVal = 7;
        if (billingDays[nameVal] > 0) selectVal = billingDays[nameVal];

        return (
          <Grid item key={index} className={classes.cardSpace}>
            <Paper className={classes.paper} elevation={2}>
              <div
                className={classes.cardHolder}
                style={{
                  background: `url(${cardBackground})`,
                  boxShadow: cardShadow,
                }}
              >
                <Grid container direction="column">
                  <Grid item style={{ marginTop: 14 }}>
                    <img
                      className={classes.creditCardChip}
                      src={"./src/_images/CreditCards/CreditCard_Chip.png"}
                    />
                  </Grid>
                  <Grid item style={{ marginTop: 8 }}>
                    <Grid container direction="row">
                      <Grid item xs={11}>
                        <div className={classes.creditCardLast4Holder}>
                          {cardItem.cardType === "AmericanExpress" ? (
                            <Typography
                              className={classes.creditCardLast4}
                              style={{ paddingLeft: 22 }}
                            >
                              XXXX XXXXXX X{cardItem.ccLastFour}
                            </Typography>
                          ) : (
                            <Typography className={classes.creditCardLast4}>
                              XXXX XXXX XXXX {cardItem.ccLastFour}
                            </Typography>
                          )}
                        </div>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item>
                    <Grid container direction="row" style={{ marginTop: 24 }}>
                      <Grid item xs={9}>
                        <Typography className={classes.creditCardName}>
                          {name}
                        </Typography>
                      </Grid>
                      <Grid item xs={3}>
                        <CreditCardSwitch cardType={cardItem.cardType} />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </div>
              <Grid container direction="column">
                <Grid item style={{ marginTop: 20 }}>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                  >
                    {cardItem.CreditCardStatus === "Rejected" ? (
                      <>
                        <Grid
                          item
                          style={{ textAlign: "center", marginBottom: -5 }}
                        >
                          <RedTextTypography>
                            {t("payments.cardRejectedMessage")}
                          </RedTextTypography>
                        </Grid>
                      </>
                    ) : (
                      <>
                        {!profile[0]?.indigent && (
                          <>
                            <Grid item>
                              <GreenRadio
                                checked={
                                  selectedValue === cardItem.ccLastFour &&
                                  cardItem.CreditCardStatus === "Active"
                                }
                                onChange={handleRadioChange}
                                value={cardItem.ccLastFour}
                                inputProps={{
                                  "aria-label": cardItem.ccLastFour,
                                }}
                                disabled={
                                  user.autoPayEnabled === false ? true : false
                                }
                              />
                            </Grid>
                            <Grid item>
                              <Typography>{t("payments.autoPay")}</Typography>
                            </Grid>
                            <Grid item>
                              <div style={{ marginTop: -14 }}>
                                <Tooltip
                                  placement="top"
                                  disableFocusListener
                                  title={
                                    <WhiteTextTypography>
                                      {t("payments.autoPayMessage")}
                                    </WhiteTextTypography>
                                  }
                                >
                                  <IconButton aria-label="info" size="large">
                                    <InfoIcon />
                                  </IconButton>
                                </Tooltip>
                              </div>
                            </Grid>
                          </>
                        )}
                      </>
                    )}
                  </Grid>
                </Grid>
                <Grid item style={{ marginBottom: 20 }}>
                  {cardItem.CreditCardStatus === "Rejected" ? (
                    <div style={{ height: 40 }} />
                  ) : (
                    <>
                      {!profile[0]?.indigent && (
                        <Grid
                          container
                          direction="row"
                          justifyContent="center"
                          alignItems="center"
                        >
                          <Grid style={{ paddingRight: 5 }}>
                            <Typography>
                              {t("payments.billingCycleLabel")}
                            </Typography>
                          </Grid>
                          <Grid style={{ paddingLeft: 5 }}>
                            <Select
                              name={nameVal}
                              variant="outlined"
                              value={selectVal}
                              onChange={handleBillingDaysChange}
                              margin="dense"
                            >
                              <MenuItem value={14}>
                                {t("payments.biweekly")}
                              </MenuItem>
                              <MenuItem value={30}>
                                {t("payments.monthly")}
                              </MenuItem>
                              {cardItem.billingDays === 14 ||
                              cardItem.billingDays === 30 ? null : (
                                <MenuItem value={cardItem.billingDays}>
                                  {cardItem.billingDays} Days
                                </MenuItem>
                              )}
                            </Select>
                          </Grid>
                        </Grid>
                      )}
                    </>
                  )}
                </Grid>
                <Grid item>
                  <Grid container direction="row" justifyContent="space-evenly">
                    <Grid item>
                      <Button
                        size="medium"
                        variant="contained"
                        color="primary"
                        style={{ width: 120, height: 40 }}
                        disabled={user.ccEnabled === false}
                        onClick={() => editClick("Edit", { cardItem })}
                      >
                        {t("payments.editButton")}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        size="medium"
                        variant="contained"
                        color="secondary"
                        style={{ width: 120, height: 40 }}
                        onClick={() => {
                          setCardInfo(cardItem.ccLastFour);
                          setConfirmOpen(true);
                        }}
                      >
                        {t("payments.deleteButton")}
                      </Button>
                      <ConfirmationDialog
                        title={t("payments.confirmation")}
                        open={confirmOpen}
                        setOpen={setConfirmOpen}
                        onConfirm={() => handleDelete(cardInfo)}
                      >
                        {t("payments.deleteMessage")}
                      </ConfirmationDialog>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        );
      })}
    </>
  );
}

CardBuilder.propTypes = {
  user: PropTypes.object.isRequired,
  cardItems: PropTypes.array.isRequired,
  name: PropTypes.string.isRequired,
  editClick: PropTypes.func.isRequired,
  deletePaymentMethod: PropTypes.func.isRequired,
  defaultPaymentMethod: PropTypes.func.isRequired,
  saveBillingDaysUpdate: PropTypes.func.isRequired,
  profile:PropTypes.array,
};

export default CardBuilder;
