import React, { useState } from "react";

import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import makeStyles from "@mui/styles/makeStyles";
import { useTranslation, Trans } from "react-i18next";
import { GreenButton } from "../_helpers/customMUI";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import PropTypes from "prop-types";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import whyLifeSaferImage from "../_images/whyLifeSafer.jpg";
import { acceptPriceQuote } from "../_api/appointmentApi";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { phoneNumberFormat } from "../_helpers/phoneNumberHelper";

const useStyles = makeStyles((theme) => ({
  toolbar: theme.mixins.toolbar,
  content: { flexGrow: 1 },
  topGrid: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(4),
    },
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    // height: 280,
    // width: 320,
    width: "95%",
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  pricingInformationDesctiption1: {
    fontSize: "12px",
    paddingTop: "2px",
    paddingBottom: "8px",
    color: "#00000061",
  },

  pricingInformationDesctiption2: {
    fontSize: "12px",
    paddingTop: "2px",
    paddingBottom: "10px",
    color: "#00000061",
  },

  yourInformationTitle: {
    fontSize: "14px",
    color: "#00000061",
  },
}));

const Info = ({
  setStep,
  potentionInfoClient,
  setQuoteStatus,
  setIsLoading,
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const theme = useTheme();
  const [submitting, setSubmitting] = useState(false);
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [expandedItems, setExpandedItems] = useState({});
  const quoteValidDate = potentionInfoClient?.priceQuoteExpirationDate?.replace(
    /:\d{2}(\s[AP]M)/,
    "$1",
  );
  let deviceTypes = {
    IID: "Ignition Interlock",
    PAM: "Portable Alcohol Monitor",
    ISA: "Intelligent Speed Assistance",
  };

  const handleSheduleClick = () => {
    setSubmitting(true);
    acceptPriceQuote(potentionInfoClient?.priceQuoteID)
      .then((x) => {
        if (x?.status) {
          setStep("Schedule");
        }
      })
      .catch((e) => {
        setQuoteStatus("NO_QUOTE");
        // sessionStorage.removeItem("quoteStep");
        // sessionStorage.removeItem("lastActiveQuoteStep");
        setStep(null);
        setIsLoading(false);
        console.error("error", e);
      })
      .finally(() => {
        setIsLoading(false);
        setSubmitting(false);
      });
  };

  const specialistHelping =
    potentionInfoClient?.deviceType === "IID" ||
    potentionInfoClient?.deviceType === "ISA"
      ? "drivers"
      : "clients";
  const specialistNumber =
    potentionInfoClient?.deviceType === "IID" ||
    potentionInfoClient?.deviceType === "PAM"
      ? "(855) 221-0171"
      : "(833) 396-8034";

  const faqs = [
    {
      title: t("quote.faqTitle1"),
      description: t("quote.faqDescription1"),
    },
    {
      title: t("quote.faqTitle2"),
      description: t("quote.faqDescription2"),
    },
    {
      title: t("quote.faqTitle3"),
      description: t("quote.faqDescription3"),
    },
    {
      title: t("quote.faqTitle4"),
      description: t("quote.faqDescription4"),
    },
    {
      title: t("quote.faqTitle5"),
      description: t("quote.faqDescription5"),
    },
    {
      title: t("quote.faqTitle6"),
      description: t("quote.faqDescription6"),
    },
    {
      title: t("quote.faqTitle7"),
      description: t("quote.faqDescription7"),
    },
    {
      title: t("quote.faqTitle8"),
      description: t("quote.faqDescription8"),
    },
    {
      title: t("quote.faqTitle9"),
      description: t("quote.faqDescription9"),
    },
    {
      title: t("quote.faqTitle10"),
      description: t("quote.faqDescription10"),
    },
    {
      title: t("quote.faqTitle11"),
      description: t("quote.faqDescription11"),
    },
    {
      title: t("quote.faqTitle12"),
      description: t("quote.faqDescription12"),
    },
    {
      title: t("quote.faqTitle13"),
      description: t("quote.faqDescription13"),
    },
    {
      title: t("quote.faqTitle14"),
      description: t("quote.faqDescription14"),
    },
    {
      title: t("quote.faqTitle15"),
      description: t("quote.faqDescription15"),
    },
  ];

  const faqPams = [
    {
      title: t("quote.faqPamTitle1"),
      description: t("quote.faqPamDescription1"),
    },
    {
      title: t("quote.faqPamTitle2"),
      description: t("quote.faqPamDescription2"),
    },
    {
      title: t("quote.faqPamTitle3"),
      description: t("quote.faqPamDescription3"),
    },
    {
      title: t("quote.faqPamTitle4"),
      description: t("quote.faqPamDescription4"),
    },
    {
      title: t("quote.faqPamTitle5"),
      description: t("quote.faqPamDescription5"),
    },
    {
      title: t("quote.faqPamTitle6"),
      description: t("quote.faqPamDescription6"),
    },
    {
      title: t("quote.faqPamTitle7"),
      description: t("quote.faqPamDescription7"),
    },
    {
      title: t("quote.faqPamTitle8"),
      description: t("quote.faqPamDescription8"),
    },
    {
      title: t("quote.faqPamTitle9"),
      description: t("quote.faqPamDescription9"),
    },
    {
      title: t("quote.faqPamTitle10"),
      description: t("quote.faqPamDescription10"),
    },
    {
      title: t("quote.faqPamTitle11"),
      description: t("quote.faqPamDescription11"),
    },
    {
      title: t("quote.faqPamTitle12"),
      description: t("quote.faqPamDescription12"),
    },
    {
      title: t("quote.faqPamTitle13"),
      description: t("quote.faqPamDescription13"),
    },
  ];

  const faqIsas = [
    {
      title: t("quote.faqIsaTitle1"),
      description: t("quote.faqIsaDescription1"),
    },
    {
      title: t("quote.faqIsaTitle2"),
      description: t("quote.faqIsaDescription2"),
    },
    {
      title: t("quote.faqIsaTitle3"),
      description: t("quote.faqIsaDescription3"),
    },
    {
      title: t("quote.faqIsaTitle4"),
      description: t("quote.faqIsaDescription4"),
    },
    {
      title: t("quote.faqIsaTitle5"),
      description: t("quote.faqIsaDescription5"),
    },
    {
      title: t("quote.faqIsaTitle6"),
      description: t("quote.faqIsaDescription6"),
    },
    {
      title: t("quote.faqIsaTitle7"),
      description: t("quote.faqIsaDescription7"),
    },
    {
      title: t("quote.faqIsaTitle8"),
      description: t("quote.faqIsaDescription8"),
    },
    {
      title: t("quote.faqIsaTitle9"),
      description: t("quote.faqIsaDescription9"),
    },
    {
      title: t("quote.faqIsaTitle10"),
      description: t("quote.faqIsaDescription10"),
    },
    {
      title: t("quote.faqIsaTitle11"),
      description: t("quote.faqIsaDescription11"),
    },
    {
      title: t("quote.faqIsaTitle12"),
      description: t("quote.faqIsaDescription12"),
    },
    {
      title: t("quote.faqIsaTitle13"),
      description: t("quote.faqIsaDescription13"),
    },
    {
      title: t("quote.faqIsaTitle14"),
      description: t("quote.faqIsaDescription14"),
    },
    {
      title: t("quote.faqIsaTitle15"),
      description: t("quote.faqIsaDescription15"),
    },
    {
      title: t("quote.faqIsaTitle16"),
      description: t("quote.faqIsaDescription16"),
    },
    {
      title: t("quote.faqIsaTitle17"),
      description: t("quote.faqIsaDescription17"),
    },
    {
      title: t("quote.faqIsaTitle18"),
      description: t("quote.faqIsaDescription18"),
    },
    {
      title: t("quote.faqIsaTitle19"),
      description: t("quote.faqIsaDescription19"),
    },
    {
      title: t("quote.faqIsaTitle20"),
      description: t("quote.faqIsaDescription20"),
    },
    {
      title: t("quote.faqIsaTitle21"),
      description: t("quote.faqIsaDescription21"),
    },
    {
      title: t("quote.faqIsaTitle22"),
      description: t("quote.faqIsaDescription22"),
    },
    {
      title: t("quote.faqIsaTitle23"),
      description: t("quote.faqIsaDescription23"),
    },
  ];

  const oneTimeInstallationCost =
    potentionInfoClient?.priceQuoteDetails?.filter(
      (x) =>
        (x?.invoiceItemType === "INVOICE" ||
          x?.invoiceItemType === "CONTRACTOR") &&
        x?.invoiceItemType !== "CREDIT" &&
        x?.quantity === 1,
    );

  const oneTimeInstallationCredit =
    potentionInfoClient?.priceQuoteDetails?.filter(
      (x) => x?.invoiceItemType === "CREDIT",
    );

  const weeklyInstallationCost = potentionInfoClient?.priceQuoteDetails?.filter(
    (x) =>
      (x?.invoiceItemType === "CONTRACTOR" ||
        x?.invoiceItemType === "INVOICE") &&
      x?.quantity !== 1 &&
      x?.invoiceItemType !== "CREDIT",
  );

  const biWeeklyBreakdownTotal = weeklyInstallationCost?.reduce(
    (sum, item) => sum + (item?.total || 0),
    0,
  );

  const oneTimeInstallationTotal = oneTimeInstallationCost?.reduce(
    (sum, item) => sum + (item?.total || 0),
    0,
  );

  const faqFilter =
    potentionInfoClient?.deviceType === "IID"
      ? faqs
      : potentionInfoClient?.deviceType === "PAM"
        ? faqPams
        : faqIsas;

  const handleToggle = (index) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const ClickableDeviceType = ({ children }) => {
    const handleClick = () => {
      if (!isMobile) return;

      const target = document.getElementById("target-card");
      if (target) {
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    };

    return (
      <u
        style={{ cursor: isMobile ? "pointer" : "default" }}
        onClick={handleClick}
      >
        {children}
      </u>
    );
  };

  ClickableDeviceType.propTypes = {
    children: PropTypes.array,
  };

  const Pricing = () => {
    return (
      <Grid
        sx={{
          marginTop: "18px",
          display: "flex",
          // flexDirection: "column",
          justifyContent: "center",
          // alignItems:isMobile ? "center" : "row"
        }}
        // md={8}
        // xs={12}
      >
        <Paper className={classes.paper} elevation={2}>
          <Grid container direction="column">
            <Grid item>
              <Grid container direction="column">
                <Grid item>
                  <Typography
                    className={classes.cardHeader}
                    style={{
                      letterSpacing: "0.0em",
                      fontSize: 18,
                      fontWeight: "bold",
                    }}
                  >
                    {isMobile ? (
                      <>
                        {t("quote.pricingTitle", {
                          deviceType:
                            deviceTypes[potentionInfoClient?.deviceType],
                        })}
                      </>
                    ) : (
                      <>{t("quote.quoteOverview")}</>
                    )}
                  </Typography>
                </Grid>

                <Grid
                  item
                  style={{
                    marginTop: "4px",
                    display: "flex",
                    justifyContent: "space-between",
                    width: isMobile ? "100%" : "74%",
                    gap: "4px",
                  }}
                >
                  <Grid item>
                    <Typography sx={{ fontSize: "12px", color: "#00000061" }}>
                      {/* {t("quote.biWeekly")} */}
                      {t("quote.biWeekly", {
                        pricingDuration: potentionInfoClient?.paymentInterval,
                      })}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "26px",
                        fontWeight: "900",
                        marginTop: "6px",
                      }}
                    >
                      <span style={{ fontSize: "18px", verticalAlign: "top" }}>
                        $
                      </span>
                      {/* {potentionInfoClient?.invoiceTotal
                        ? Number(potentionInfoClient?.invoiceTotal).toFixed(2)
                        : "0.00"} */}
                      {Number(biWeeklyBreakdownTotal).toFixed(2)}
                      <span style={{ fontSize: "18px", verticalAlign: "top" }}>
                        *
                      </span>
                    </Typography>
                  </Grid>
                  <Grid item>
                    <Typography sx={{ fontSize: "12px", color: "#00000061" }}>
                      {t("quote.oneTimeInstallation")}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "26px",
                        fontWeight: "900",
                        marginTop: "6px",
                      }}
                    >
                      <span style={{ fontSize: "18px", verticalAlign: "top" }}>
                        $
                      </span>
                      {/* {Number(potentionInfoClient?.laborChargesTotal).toFixed(
                        2,
                      )} */}
                      {Number(oneTimeInstallationTotal).toFixed(2)}
                    </Typography>
                  </Grid>
                </Grid>

                <Grid sx={{ marginTop: "7px", width: "100%" }}>
                  <Typography
                    sx={{
                      fontSize: "13px",
                      marginBottom: "22px",
                      color: "#00000061",
                    }}
                  >
                    <Trans
                      i18nKey={
                        isMobile
                          ? "quote.infoDescription1"
                          : "quote.infoDescriptionWeb1"
                      }
                      values={{
                        pricingDuration: potentionInfoClient?.paymentInterval,
                        deviceType:
                          (
                            deviceTypes[potentionInfoClient?.deviceType] || ""
                          ).toLowerCase() + " pricing",
                      }}
                      components={{
                        click: <ClickableDeviceType />,
                        u: <u />,
                      }}
                    />
                  </Typography>
                  <GreenButton
                    size="small"
                    variant="contained"
                    disabled={submitting}
                    sx={{
                      width: "100%",
                      height: "36px !important",
                      color: "rgb(28, 53, 94) !important",
                      fontWeight: "bold",
                    }}
                    color="primary"
                    onClick={handleSheduleClick}
                  >
                    {t("registration.continue")}
                  </GreenButton>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    );
  };

  const SpecialistCard = () => {
    return (
      <Grid
        sx={{ marginTop: "18px", display: "flex", justifyContent: "center" }}
        // md={4}
        // xs={12}
      >
        <Paper
          className={classes.paper}
          elevation={2}
          sx={{
            height: "fit-content",
          }}
        >
          <Grid container direction="column">
            <Grid item>
              <Grid container direction="row">
                <Grid item>
                  <Typography
                    className={classes.cardHeader}
                    style={{
                      letterSpacing: "0.0em",
                      fontSize: 15,
                      fontWeight: "800",
                    }}
                  >
                    {t("quote.meetSpecialist", {
                      convictionState: potentionInfoClient?.convictionState,
                    })}
                  </Typography>
                </Grid>

                <Grid
                  item
                  sx={{ display: "flex", width: "100%", marginTop: "10px" }}
                >
                  <Grid sx={{ display: "flex", flexGrow: 0, flexShrink: 0 }}>
                    {potentionInfoClient?.salesTeamInfo?.image ? (
                      <img
                        src={potentionInfoClient?.salesTeamInfo?.image}
                        style={{
                          height: "50px",
                          width: "50px",
                          borderRadius: "100%",
                        }}
                      />
                    ) : (
                      <AccountCircleIcon
                        sx={{
                          height: "50px",
                          width: "50px",
                        }}
                      />
                    )}
                  </Grid>
                  <Grid
                    sx={{
                      fontSize: "13px",
                      paddingLeft: "8px",
                      marginTop: "4px",
                    }}
                  >
                    <Trans
                      i18nKey="quote.specialistDescription"
                      values={{
                        name: potentionInfoClient?.salesTeamInfo?.firstName,
                        state: potentionInfoClient?.convictionState,
                        serviceYears:
                          potentionInfoClient?.salesTeamInfo?.serviceYears,
                        helping: specialistHelping,
                        specialistNumber: specialistNumber,
                        deviceType:
                          deviceTypes[
                            potentionInfoClient?.deviceType
                          ]?.toLowerCase() + " pricing",
                      }}
                      components={{
                        u: (
                          <u style={{ color: "#005EA6", fontWeight: "bold" }} />
                        ),
                        b: <b />,
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    );
  };

  const PricingInformationCard = () => {
    return (
      <Grid
        sx={{
          marginTop: "22px",
          display: "flex",
          justifyContent: "center",
          // width: "100%",
          // background: "red",
          height: "fit-content",
        }}
        id="target-card"
        // xs={12}
        // md={8}
      >
        <Paper className={classes.paper} elevation={2}>
          <Grid container direction="column">
            <Grid item>
              <Grid container direction="row">
                <Grid item>
                  <Typography
                    className={classes.cardHeader}
                    style={{
                      letterSpacing: "0.0em",
                      fontSize: 18,
                      fontWeight: "bold",
                    }}
                  >
                    {isMobile
                      ? t("quote.pricingInformationTitle", {
                          deviceType:
                            deviceTypes[potentionInfoClient?.deviceType],
                        })
                      : t("quote.quoteBreakdown")}
                  </Typography>
                  <Typography sx={{ fontSize: "12px", marginTop: "2px" }}>
                    {isMobile ? "" : "Quote"} {t("profile.id")}:{" "}
                    {potentionInfoClient?.priceQuoteID}
                  </Typography>
                </Grid>

                <Accordion
                  disableGutters
                  elevation={0}
                  square
                  sx={{
                    background: "transparent",
                    "&:before": {
                      display: "none",
                    },
                    borderBottom: isMobile ? "1px solid #ccc" : "0px",
                    width: "100%",
                    padding: "0px !important",
                    "& .MuiAccordionSummary-root": {
                      // margin: "16px 0px 0px 0px !important",
                      margin: "0px !important",
                      minHeight: "20px !important",
                      height: "20px !important",
                      marginTop: "14px !important",
                    },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ padding: "0px !important" }}
                  >
                    <Grid
                      sx={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <Grid>
                        <Typography
                          sx={{ fontWeight: "bold", fontSize: "15px" }}
                        >
                          {t("quote.oneTimeInstallation")}
                        </Typography>
                      </Grid>

                      <Grid>
                        <Typography
                          sx={{ fontWeight: "bold", fontSize: "15px" }}
                        >
                          ${Number(oneTimeInstallationTotal).toFixed(2)}
                        </Typography>
                      </Grid>
                    </Grid>
                  </AccordionSummary>

                  <AccordionDetails sx={{ padding: "0px !important" }}>
                    <Grid
                      item
                      style={{
                        // marginTop: "4px",
                        display: "flex",
                        justifyContent: "space-between",
                        width: "100%",
                        gap: "4px",
                        paddingRight: "24px",
                      }}
                    >
                      <Grid item sx={{ textAlign: "start" }}>
                        {oneTimeInstallationCost?.map((x) => (
                          <Typography
                            key={x?.orderNumber}
                            // sx={{
                            //   fontSize: "12px",
                            //   paddingTop: "2px",
                            //   paddingBottom: "8px",
                            //   color:"#00000061"
                            // }}
                            className={classes.pricingInformationDesctiption1}
                          >
                            {x?.description}
                          </Typography>
                        ))}
                      </Grid>

                      <Grid item sx={{ textAlign: "end" }}>
                        {oneTimeInstallationCost?.map((x) => (
                          <Typography
                            key={x?.orderNumber}
                            className={classes.pricingInformationDesctiption1}
                          >
                            ${Number(x?.total).toFixed(2)}
                          </Typography>
                        ))}

                        {/* <Typography
                          className={classes.pricingInformationDesctiption2}
                        >
                          $10.00
                        </Typography> */}
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                <Accordion
                  disableGutters
                  elevation={0}
                  square
                  sx={{
                    background: "transparent",
                    "&:before": {
                      display: "none",
                    },
                    // borderBottom: "1px solid #ccc",
                    width: "100%",
                    padding: "0px !important",
                    "& .MuiAccordionSummary-root": {
                      // margin: "16px 0px 0px 0px !important",
                      margin: "0px !important",
                      minHeight: "20px !important",
                      height: "20px !important",
                      marginTop: "14px !important",
                    },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ padding: "0px !important" }}
                  >
                    <Grid
                      sx={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <Grid>
                        <Typography
                          sx={{ fontWeight: "bold", fontSize: "15px" }}
                        >
                          {t("quote.biWeeklyBreakdown", {
                            pricingDuration:
                              potentionInfoClient?.paymentInterval,
                          })}
                        </Typography>
                      </Grid>

                      <Grid>
                        <Typography
                          sx={{ fontWeight: "bold", fontSize: "15px" }}
                        >
                          ${Number(biWeeklyBreakdownTotal).toFixed(2)}
                        </Typography>
                      </Grid>
                    </Grid>
                  </AccordionSummary>

                  <AccordionDetails sx={{ padding: "0px !important" }}>
                    <Grid
                      item
                      style={{
                        // marginTop: "4px",
                        display: "flex",
                        justifyContent: "space-between",
                        width: "100%",
                        gap: "4px",
                        paddingRight: "24px",
                      }}
                    >
                      <Grid item sx={{ textAlign: "start" }}>
                        {weeklyInstallationCost?.map((x) => (
                          <Typography
                            key={x?.orderNumber}
                            className={classes.pricingInformationDesctiption1}
                          >
                            {/* {t("quote.biWeeklyLease")} */}
                            {x?.description}
                          </Typography>
                        ))}

                        {/* <Typography
                          className={classes.pricingInformationDesctiption2}
                        >
                          {t("payments.tax")}
                        </Typography> */}
                      </Grid>

                      <Grid item sx={{ textAlign: "end" }}>
                        {weeklyInstallationCost?.map((x) => (
                          <Typography
                            key={x?.orderNumber}
                            className={classes.pricingInformationDesctiption1}
                          >
                            ${Number(x?.total).toFixed(2)}
                          </Typography>
                        ))}

                        {/* <Typography
                          className={classes.pricingInformationDesctiption2}
                        >
                          $4.93
                        </Typography> */}
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                {potentionInfoClient?.creditTotal !== 0 &&
                  potentionInfoClient?.creditTotal !== null && (
                    <Accordion
                      disableGutters
                      elevation={0}
                      square
                      sx={{
                        background: "transparent",
                        "&:before": {
                          display: "none",
                        },
                        // borderBottom: "1px solid #ccc",
                        width: "100%",
                        padding: "0px !important",
                        "& .MuiAccordionSummary-root": {
                          // margin: "16px 0px 0px 0px !important",
                          margin: "0px !important",
                          minHeight: "20px !important",
                          height: "20px !important",
                          marginTop: "14px !important",
                        },
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{ padding: "0px !important" }}
                      >
                        <Grid
                          sx={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <Grid>
                            <Typography
                              sx={{ fontWeight: "bold", fontSize: "15px" }}
                            >
                              {t("quote.oneTimeInstallationCredits")}
                            </Typography>
                          </Grid>

                          <Grid>
                            <Typography
                              sx={{ fontWeight: "bold", fontSize: "15px" }}
                            >
                              {potentionInfoClient?.creditTotal < 0 && "-"}$
                              {Math.abs(
                                potentionInfoClient?.creditTotal?.toFixed(2),
                              )}
                            </Typography>
                          </Grid>
                        </Grid>
                      </AccordionSummary>

                      <AccordionDetails sx={{ padding: "0px !important" }}>
                        <Grid
                          item
                          style={{
                            // marginTop: "4px",
                            display: "flex",
                            justifyContent: "space-between",
                            width: "100%",
                            gap: "4px",
                            paddingRight: "24px",
                          }}
                        >
                          <Grid item sx={{ textAlign: "start" }}>
                            {oneTimeInstallationCredit?.map((x) => (
                              <Typography
                                key={x?.orderNumber}
                                className={
                                  classes.pricingInformationDesctiption1
                                }
                              >
                                {/* {t("quote.biWeeklyLease")} */}
                                {x?.description}
                              </Typography>
                            ))}

                            {/* <Typography
                          className={classes.pricingInformationDesctiption2}
                        >
                          {t("payments.tax")}
                        </Typography> */}
                          </Grid>

                          <Grid item sx={{ textAlign: "end" }}>
                            {oneTimeInstallationCredit?.map((x) => (
                              <Typography
                                key={x?.orderNumber}
                                className={
                                  classes.pricingInformationDesctiption1
                                }
                              >
                                ${Number(x?.total)?.toFixed(2)}
                              </Typography>
                            ))}
                          </Grid>
                        </Grid>
                        <Grid sx={{ display: "flex" }}>
                          <Typography
                            sx={{
                              fontSize: "13px",
                              marginBottom: "22px",
                              color: "#00000061",
                            }}
                          >
                            {t("quote.creditDescription", {
                              pricingDuration:
                                potentionInfoClient?.paymentInterval,
                            })}
                          </Typography>
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  )}

                {!isMobile && (
                  <Grid
                    sx={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: "18px",
                    }}
                  >
                    <Grid>
                      <Typography
                        sx={{
                          fontWeight: "bold",
                          fontSize: "12px",
                          color: "#00000061",
                        }}
                      >
                        {potentionInfoClient?.deviceType}
                        {t("quote.quoteValid")} {quoteValidDate}
                      </Typography>
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    );
  };

  const TransparentPricingCard = () => {
    return (
      <>
        <Grid
          sx={{
            marginTop: "22px",
            display: "flex",
            justifyContent: "center",
            // width: "100%",
          }}
          // xs={12}
          // md={8}
        >
          <Paper
            className={classes.paper}
            elevation={2}
            sx={{
              background: "#F1F7FF",
            }}
          >
            <Grid container direction="column">
              <Grid item>
                <Grid container direction="row">
                  <Grid item>
                    <Typography
                      className={classes.cardHeader}
                      style={{
                        letterSpacing: "0.0em",
                        fontSize: 18,
                        fontWeight: "bold",
                      }}
                    >
                      {t("quote.transparentPricing")}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    sx={{
                      display: "flex",
                      width: "100%",
                      alignItems: "center",
                      fontSize: "13px",
                      mt: isMobile ? 1 : -1,
                      cursor: "pointer",
                    }}
                    onClick={() => setStep("QuoteUpload")}
                  >
                    <Grid>
                      {t("quote.transparentPricingDescription", {
                        deviceType:
                          deviceTypes[potentionInfoClient?.deviceType],
                      })}
                    </Grid>

                    <Grid
                      sx={{
                        textAlign: "center",
                        color: "#005EA6",
                        padding: "20px",
                      }}
                    >
                      <ArrowForwardIcon />
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            // width: "100%",
          }}
          // md={4}
        ></Grid>
      </>
    );
  };

  const YourInformation = () => {
    return (
      <Grid
        sx={{
          marginTop: "18px",
          display: "flex",
          justifyContent: "center",
          width: "100%",
        }}
        // md={4}
        // xs={12}
      >
        <Paper className={classes.paper} elevation={2}>
          <Grid container direction="column">
            <Grid item>
              <Grid container direction="row">
                <Grid item>
                  <Typography
                    className={classes.cardHeader}
                    style={{
                      letterSpacing: "0.0em",
                      fontSize: 18,
                      fontWeight: "bold",
                      paddingBottom: "2px",
                    }}
                  >
                    {t("quote.yourInformation")}
                  </Typography>
                </Grid>

                <Grid
                  item
                  style={{
                    marginTop: "4px",
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: "4px",
                  }}
                >
                  <Grid
                    item
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      paddingLeft: "6px",
                    }}
                  >
                    <Typography className={classes.yourInformationTitle}>
                      {t("profile.name")}
                    </Typography>

                    <Typography className={classes.yourInformationTitle}>
                      {t("quote.clientId")}
                    </Typography>

                    <Typography className={classes.yourInformationTitle}>
                      {t("profile.email")}
                    </Typography>

                    <Typography className={classes.yourInformationTitle}>
                      {t("profile.phone")}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      paddingLeft: "4px",
                      textAlign: "end",
                    }}
                  >
                    <Typography sx={{ fontSize: "14px" }}>
                      {potentionInfoClient?.clientName}
                    </Typography>

                    <Typography sx={{ fontSize: "14px" }}>
                      {potentionInfoClient?.clientID}
                    </Typography>

                    <Typography sx={{ fontSize: "14px" }}>
                      {potentionInfoClient?.email}
                    </Typography>

                    <Typography sx={{ fontSize: "14px" }}>
                      {phoneNumberFormat(potentionInfoClient?.cellPhone)}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid container direction="row" sx={{ marginTop: "20px" }}>
                <Grid item>
                  <Typography
                    className={classes.cardHeader}
                    style={{
                      letterSpacing: "0.0em",
                      fontSize: 18,
                      fontWeight: "bold",
                      paddingBottom: "2px",
                    }}
                  >
                    {t("quote.quoteDetails")}
                  </Typography>
                </Grid>

                <Grid
                  item
                  style={{
                    marginTop: "4px",
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: "4px",
                  }}
                >
                  <Grid
                    item
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      paddingLeft: "6px",
                    }}
                  >
                    <Typography className={classes.yourInformationTitle}>
                      {t("quote.device")}
                    </Typography>

                    <Typography className={classes.yourInformationTitle}>
                      {t("quote.leaseDuration")}
                    </Typography>
                    {potentionInfoClient?.deviceType !== "PAM" &&
                      potentionInfoClient?.vehicle !== null && (
                        <Typography className={classes.yourInformationTitle}>
                          {t("profile.vehicle")}
                        </Typography>
                      )}
                    <Typography className={classes.yourInformationTitle}>
                      {t("appointments.installStateLabel")}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      paddingLeft: "4px",
                      textAlign: "end",
                    }}
                  >
                    <Typography sx={{ fontSize: "14px" }}>
                      {deviceTypes[potentionInfoClient?.deviceType]}
                    </Typography>

                    <Typography sx={{ fontSize: "14px" }}>
                      {potentionInfoClient?.serviceAgreementLength} months
                    </Typography>
                    {potentionInfoClient?.deviceType !== "PAM" &&
                      potentionInfoClient?.vehicle !== null && (
                        <Typography sx={{ fontSize: "14px" }}>
                          {potentionInfoClient?.vehicle || "N/A"}
                        </Typography>
                      )}
                    <Typography sx={{ fontSize: "14px" }}>
                      {potentionInfoClient?.convictionState}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    );
  };

  //   const WhyLifeSafer = () => {
  //  return (
  //   <Grid
  //     container
  //     spacing={2}
  //     sx={{
  //       marginTop: "18px",
  //       width: "100%",
  //     }}
  //   >
  //     {/* LEFT: Image */}
  //     <Grid item xs={12} md={6}>
  //       <img
  //         src={pricing?.salesTeamInfo?.image}
  //         style={{
  //           width: "100%",
  //           height: "300px",
  //           objectFit: "cover",
  //           borderRadius: "6px",
  //         }}
  //       />
  //     </Grid>

  //     {/* RIGHT: Content */}
  //     <Grid item xs={12} md={6} sx={{display:"flex",flexDirection:"column",justifyContent:"center",paddingLeft:"140px" }}>
  //       <Typography
  //         sx={{
  //           fontWeight: "bold",
  //           fontSize: "20px",
  //           paddingBottom: "5px",
  //         }}
  //       >
  //         {t("quote.whyLifeSafer")}
  //       </Typography>

  // <Grid sx={{ fontSize: "13px"}}>
  //   <ul
  //     style={{
  //       paddingLeft: 18,
  //       marginTop: 2,
  //       display: "flex",
  //       flexDirection: "column",
  //       gap: "8px",
  //     }}
  //   >
  //     <li>
  //       <Trans i18nKey="quote.whyTitle1" components={{ b: <b /> }} />
  //       {t("quote.whyDescription1", {
  //         deviceType: deviceTypes[pricing?.deviceType],
  //       })}
  //     </li>

  //     <li>
  //       <Trans i18nKey="quote.whyTitle2" components={{ b: <b /> }} />
  //       {t("quote.whyDescription2", {
  //         deviceType: deviceTypes[pricing?.deviceType],
  //       })}
  //     </li>

  //     <li>
  //       <Trans i18nKey="quote.whyTitle3" components={{ b: <b /> }} />
  //       {t("quote.whyDescription3", {
  //         helper: specialistHelping,
  //       })}
  //     </li>
  //   </ul>
  // </Grid>
  //     </Grid>
  //   </Grid>
  // );

  //   };

  const WhyLifeSafer = () => {
    return (
      <Grid
        container
        sx={{
          marginTop: "18px",
          display: "flex",
          // justifyContent: "center",
          width: "98%",
          marginLeft: isMobile ? "0px" : "20px",
          // background: "red",
          // textAlign:"start"
        }}
      >
        <Grid item md={6} xs={12}>
          {isMobile && (
            <Typography
              sx={{
                fontWeight: "bold",
                fontSize: "20px",
                paddingBottom: "5px",
              }}
            >
              {t("quote.whyLifeSafer")}
            </Typography>
          )}

          <img
            src={whyLifeSaferImage}
            style={{
              width: isMobile ? "100%" : "96%",
              height: isMobile ? "240px" : "350px",
              objectFit: "cover",
              borderRadius: "6px",
            }}
          />
        </Grid>

        <Grid
          item
          md={6}
          sx={{
            flexDirection: "column",
            display: "flex",
            justifyContent: "center",
          }}
          xs={12}
        >
          {!isMobile && (
            <Typography
              sx={{
                fontWeight: "bold",
                fontSize: "20px",
                paddingBottom: "5px",
              }}
            >
              {t("quote.whyLifeSafer")}
            </Typography>
          )}

          <Grid sx={{ fontSize: "13px", width: "95%" }}>
            <ul
              style={{
                paddingLeft: 26,
                marginTop: 2,
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                width: isMobile ? "101%" : "95%",
              }}
            >
              <li style={{ color: "#707070" }}>
                <Trans i18nKey="quote.whyTitle1" components={{ b: <b /> }} />
                {t("quote.whyDescription1", {
                  deviceType: deviceTypes[potentionInfoClient?.deviceType],
                })}
              </li>

              <li style={{ color: "#707070" }}>
                <Trans i18nKey="quote.whyTitle2" components={{ b: <b /> }} />
                {t("quote.whyDescription2", {
                  deviceType: deviceTypes[potentionInfoClient?.deviceType],
                })}
              </li>

              <li style={{ color: "#707070" }}>
                <Trans i18nKey="quote.whyTitle3" components={{ b: <b /> }} />
                {t("quote.whyDescription3", {
                  helper: specialistHelping,
                })}
              </li>
            </ul>
          </Grid>
        </Grid>
      </Grid>
    );
  };

  const Faq = () => {
    return (
      <Grid
        container
        sx={{
          marginTop: "18px",
          display: "flex",
          // justifyContent: "center",
          width: "98%",
          background: "#EFF0F4",
          padding: "20px",
          // background: "red",
          // textAlign:"start"
        }}
      >
        <Grid item md={4} xs={12} sx={{ marginTop: "12px" }}>
          <Typography sx={{ fontWeight: "bold", fontSize: isMobile ? 18 : 26 }}>
            {t("faqs.header")}
          </Typography>
        </Grid>

        <Grid
          item
          md={8}
          sx={{
            flexDirection: "column",
            display: "flex",
            justifyContent: "center",
          }}
          xs={12}
        >
          <Grid
            sx={{
              fontSize: "13px",
              width: "95%",
              marginTop: isMobile ? "16px" : "0px",
            }}
          >
            {faqFilter.map((faq, index) => {
              return (
                <Accordion
                  key={index}
                  sx={{
                    mt: index !== 0 ? 2 : 0,
                    "& .MuiButtonBase-root.MuiAccordionSummary-root.Mui-expanded":
                      {
                        minHeight: "0px !important",
                        alignItems: "flex-end",
                      },
                  }}
                  expanded={!!expandedItems[index]}
                  onChange={() => handleToggle(index)}
                >
                  <AccordionSummary
                    sx={{
                      "& .MuiAccordionSummary-content.Mui-expanded": {
                        margin: "16px 0px 0px 0px !important",
                        minHeight: "0px",
                      },
                    }}
                    // expandIcon={<AddIcon />}
                    aria-controls={`panel${index}-content`}
                    id={`panel${index}-header`}
                    expandIcon={
                      expandedItems[index] ? <RemoveIcon /> : <AddIcon />
                    }
                  >
                    <Typography
                      component="span"
                      sx={{ fontSize: "15px", fontWeight: "bold" }}
                    >
                      {faq?.title}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ fontSize: "15px" }}>
                    {faq?.description}
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </Grid>
        </Grid>
      </Grid>
    );
  };

  return (
    <>
      <Grid
        container
        sx={{ display: "flex", justifyContent: "center", width: "100%" }}
      >
        {isMobile ? (
          <>
            <Pricing />
            <SpecialistCard />
            <PricingInformationCard />
            <TransparentPricingCard />
            <YourInformation />
          </>
        ) : (
          <>
            <Grid
              item
              md={12}
              sm={12}
              sx={{
                mt: 4,
              }}
            >
              <Typography
                className={classes.cardHeader}
                style={{
                  letterSpacing: "0.0em",
                  fontSize: 30,
                  fontWeight: "bold",
                  mb: 1,
                  textAlign: "start",
                  paddingLeft: "24px",
                  // width: "%",
                }}
              >
                {t("quote.pricingTitle", {
                  deviceType: deviceTypes[potentionInfoClient?.deviceType],
                })}
              </Typography>
            </Grid>

            <Grid item md={8} xs={12}>
              <Pricing />
              <PricingInformationCard />
              <TransparentPricingCard />
            </Grid>

            <Grid item md={4}>
              <SpecialistCard />
              <YourInformation />
            </Grid>
          </>
        )}
        <WhyLifeSafer />
        <Faq />
      </Grid>
    </>
  );
};

Info.propTypes = {
  setStep: PropTypes.func,
  setIsLoading: PropTypes.func,
  setQuoteStatus: PropTypes.func,
  potentionInfoClient: PropTypes.object,
};

export default Info;
