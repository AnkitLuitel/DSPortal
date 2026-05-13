import React, { useEffect } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import useMediaQuery from "@mui/material/useMediaQuery";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PropTypes from "prop-types";
import { loadNotifications } from "../_redux/actions/notificationActions";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";
import faqData from "./FAQDataEn";
import faqDataAU from "./FAQDataAUEn";

const useStyles = makeStyles((theme) => ({
  heading: {
    fontSize: theme.typography.pxToRem(15),
    fontWeight: theme.typography.fontWeightRegular,
  },
  content: { flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
  topGrid: {
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(8),
    },
    [theme.breakpoints.down("md")]: {
      paddingTop: theme.spacing(6),
      alignContent: "center",
    },
  },
  faqSection: {
    padding: theme.spacing(1),
    margin: theme.spacing(1),
  },
}));

function FAQPage() {
  const classes = useStyles();
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const { t } = useTranslation();
  const { id } = useParams(); // id of the question to expand by default

  document.title = "LifeSafer - FAQs";
  const countryCode = sessionStorage.getItem("LSCountryCode");
  //const countryCode = 'AU';

  useEffect(() => {
    if (id !== undefined) {
      let element = document.getElementById(`faq-${id}`);
      element.scrollIntoView({ block: "center" });
    }
  });

  const reducedUSFaqs = faqData.reduce((prev, cur) => {
    if (prev[cur.category]) prev[cur.category].push(cur);
    else {
      prev[cur.category] = [];
      prev[cur.category].push(cur);
    }
    return prev;
  }, {});

  const reducedAUFaqs = faqDataAU.reduce((prev, cur) => {
    if (prev[cur.category]) prev[cur.category].push(cur);
    else {
      prev[cur.category] = [];
      prev[cur.category].push(cur);
    }
    return prev;
  }, {});

  const reducedFaqs = countryCode === "AU" ? reducedAUFaqs : reducedUSFaqs;
  const faqDataArray = countryCode === "AU" ? "faqDataAU" : "faqData";

  return (
    <div className={classes.content}>
      <div className={classes.toolbar}>
        <Grid
          container
          direction="column"
          className={classes.topGrid}
          justifyContent={isXtraSmall ? "center" : "flex-start"}
        >
          <h1>{t("faqs.header")} : </h1>
          <div>
            {Object.keys(reducedFaqs).map((key) => {
              return (
                <div key={key} className={classes.faqSection}>
                  <h1>
                    {t(
                      `faqs.${faqDataArray}.${reducedFaqs[key][0].id}.category`,
                    )}
                  </h1>
                  <div>
                    {reducedFaqs[key].map((faq, i) => {
                      if (
                        countryCode === "AU" &&
                        faq.question ===
                          "I need service done on my vehicle. What do I need to do to keep in compliance?"
                      ) {
                        return;
                      }

                      return (
                        <Accordion
                          key={i}
                          defaultExpanded={id == faq.id}
                          id={`faq-${faq.id}`}
                        >
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls={`panel${faq.id}-content`}
                            id={`panel${faq.id}-header`}
                          >
                            <Typography className={classes.heading}>
                              {t(`faqs.${faqDataArray}.${faq.id}.question`)}
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Typography>
                              <span>
                                {t(`faqs.${faqDataArray}.${faq.id}.answer`)}
                              </span>
                              {faq.internalLink !== undefined && (
                                <RouterLink to={{ pathname: faq.internalLink }}>
                                  {t(`faqs.${faqDataArray}.${faq.id}.linkText`)}
                                </RouterLink>
                              )}
                              {faq.externalLink !== undefined && (
                                <a href={faq.externalLink}>
                                  {" "}
                                  {t(`faqs.${faqDataArray}.${faq.id}.linkText`)}
                                </a>
                              )}
                            </Typography>
                          </AccordionDetails>
                        </Accordion>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </Grid>
      </div>
    </div>
  );
}

FAQPage.propTypes = {
  loadNotifications: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    notifications: state.notifications,
  };
}

const mapDispatchToProps = {
  loadNotifications,
};

export default connect(mapStateToProps, mapDispatchToProps)(FAQPage);
