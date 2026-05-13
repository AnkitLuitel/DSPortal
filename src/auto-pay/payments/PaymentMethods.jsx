import React, { useEffect } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import CardBuilder from "./CardBuilder";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import AddIcon from "@mui/icons-material/Add";

const WhiteTextTypography = withStyles({
    root: {
        fontSize: 16,
        color: "#fff",
        fontWeight: 600,
        padding: "5px 10px",
    },
})(Typography);

const useStyles = makeStyles((theme) => ({
    content: {
        flexGrow: 1,
        [theme.breakpoints.up("sm")]: { padding: theme.spacing(6) },
        [theme.breakpoints.down("sm")]: { paddingTop: theme.spacing(4) },
    },
    alertNoticeHolder: {
        backgroundColor: "rgb(209,73,91)",
        width: 300,
        margin: "0 10px 20px",
        borderRadius: 5,
        textAlign: "center",
        boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
    },
    buttonHolder: {
        paddingBottom: 30,
        [theme.breakpoints.down("sm")]: { textAlign: "center" },
    },
}));

function PaymentMethods({
    paymentMethod,
    user,
    alertNotice,
    deletePaymentMethod,
    defaultPaymentMethod,
    saveBillingDaysUpdate,
    editClick,
    makePaymentClick,
    sendToHelpClick,
    clickNewCard,
    setClickNewCard,
    balance,
}) {
    const classes = useStyles();
    const userName = user.firstName + " " + user.lastName;
    const theme = useTheme();
    const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
    const { t } = useTranslation();

    useEffect(() => {
        setClickNewCard(false);
    }, []);

    function shouldShowCard(autoPayEnabled, balance) {
        if (autoPayEnabled && balance === 0) {
            // Do not show the card
            return false;
        } else if (!autoPayEnabled && balance > 0) {
            // Show the card
            return true;
        }
        // Default case (optional handling based on your app logic)
        return false;
    }

    return (
        <div className={classes.content}>
            {!clickNewCard ? (
                <div className={classes.buttonHolder}>
                    <Button
                        size="medium"
                        variant="contained"
                        color="primary"
                        startIcon={<AddIcon style={{ fontSize: "3em" }} />}
                        style={{ width: 200, height: 50 }}
                        onClick={() => {
                            editClick("Add", null);
                            setClickNewCard(true);
                        }}
                        disabled={
                            user.allowCC === false ||
                            user.ccEnabled === false
                            //Prevvious Code
                            // user.cC_APIKey === undefined ||
                            // user.cC_APIKey === null ||
                            // user.ccEnabled === false
                        }
                    >
                        {t("payments.newCardButton")}
                    </Button>
                </div>
            ) : null}

            {paymentMethod[0].CurrentState !== "None" ? (
                user.ccEnabled === false ? (
                    <Grid
                        container
                        direction="row"
                        justifyContent={isXtraSmall ? "center" : "flex-start"}
                    >
                        <Grid item>
                            <div className={classes.alertNoticeHolder}>
                                <WhiteTextTypography>
                                    {t("payments.ccNotSupported")}
                                </WhiteTextTypography>
                            </div>
                        </Grid>
                    </Grid>
                ) : shouldShowCard(user.autoPayEnabled, balance) &&
                    paymentMethod[0].CurrentState !== "None" ? (
                    <Grid
                        container
                        direction="row"
                        justifyContent={isXtraSmall ? "center" : "flex-start"}
                    >
                        <Grid item>
                            <div className={classes.alertNoticeHolder}>
                                <WhiteTextTypography>
                                    {t("payments.ccPaidToDateInPastPart1")}
                                    <Button
                                        disabled={
                                              user.allowCC === false ||
                                              user.ccEnabled === false
                                            // user.cC_APIKey === undefined ||
                                            // user.cC_APIKey === "" ||
                                            // user.ccEnabled === false
                                        }
                                        onClick={() => {
                                            makePaymentClick();
                                        }}
                                    >
                                        <u>HERE</u>
                                    </Button>
                                    {t("payments.ccPaidToDateInPastPart2")}
                                    <Button
                                        onClick={() => {
                                            sendToHelpClick();
                                        }}
                                    >
                                        <u>CONTACT US</u>
                                    </Button>
                                </WhiteTextTypography>
                            </div>
                        </Grid>
                    </Grid>
                ) : alertNotice === true ? (
                    <Grid
                        container
                        direction="row"
                        justifyContent={isXtraSmall ? "center" : "flex-start"}
                    >
                        <Grid item>
                            <div className={classes.alertNoticeHolder}>
                                <WhiteTextTypography>
                                    {t("payments.noAutoPayMessage")}
                                </WhiteTextTypography>
                            </div>
                        </Grid>
                    </Grid>
                ) : null
            ) : null}
            <Grid
                container
                direction="row"
                justifyContent={isXtraSmall ? "center" : "flex-start"}
            >
                {paymentMethod[0].CurrentState !== "None" ? (
                    <CardBuilder
                        user={user}
                        cardItems={paymentMethod}
                        name={userName}
                        deletePaymentMethod={deletePaymentMethod}
                        defaultPaymentMethod={defaultPaymentMethod}
                        saveBillingDaysUpdate={saveBillingDaysUpdate}
                        editClick={editClick}
                    />
                ) : null}
            </Grid>
        </div>
    );
}

PaymentMethods.propTypes = {
    paymentMethod: PropTypes.array,
    user: PropTypes.object.isRequired,
    balance: PropTypes.number.isRequired,
    alertNotice: PropTypes.bool.isRequired,
    editClick: PropTypes.func.isRequired,
    deletePaymentMethod: PropTypes.func.isRequired,
    defaultPaymentMethod: PropTypes.func.isRequired,
    saveBillingDaysUpdate: PropTypes.func.isRequired,
    firstName: PropTypes.string,
    lastName: PropTypes.string,
    makePaymentClick: PropTypes.func.isRequired,
    sendToHelpClick: PropTypes.func.isRequired,
    clickNewCard: PropTypes.bool.isRequired,
    setClickNewCard: PropTypes.func.isRequired,
};

export default PaymentMethods;
