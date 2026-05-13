import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import NotificationsHeader from "./NotificationsHeader";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import FormControlLabel from "@mui/material/FormControlLabel";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Grid from "@mui/material/Grid";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import { importScript } from "@/_helpers";

import LensIcon from "@mui/icons-material/Lens";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";

const CustomAccordion = withStyles({
  root: {
    border: "1px solid rgba(0, 0, 0, .125)",
    boxShadow: "none",
    "&:not(:last-child)": {
      borderBottom: 0,
    },
    "&:before": {
      display: "none",
    },
    "&$expanded": {
      margin: "auto",
    },
    "&$expanded:hover": {
      boxShadow: "0 0 0 rgba(0,0,0,0.3)",
      zIndex: 0,
    },
    "&:hover": {
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      zIndex: 10,
    },
  },
  expanded: {},
})(Accordion);

const CustomAccordionSummary = withStyles({
  root: {
    backgroundColor: "rgba(0, 0, 0, .03)",
    borderBottom: "1px solid rgba(0, 0, 0, .125)",
    marginBottom: -1,
    minHeight: 56,
    "&$expanded": {
      minHeight: 56,
    },
  },
  content: {
    "&$expanded": {
      margin: "12px 0",
    },
  },
  expanded: {},
})(AccordionSummary);

const CustomAccordionDetails = withStyles((theme) => ({
  root: {
    padding: theme.spacing(3),
  },
}))(AccordionDetails);

const useStyles = makeStyles((theme) => ({
  unreadIcon: { fontSize: 12, marginTop: 5, color: "#6da9b3" },
  readIcon: { fontSize: 12, marginTop: 5, opacity: 0 },
  hideSmItem: { [theme.breakpoints.down("md")]: { display: "none" } },
  showXsItem: { [theme.breakpoints.up("sm")]: { display: "none" } },
  alignGridItem: {
    textAlign: "right",
    [theme.breakpoints.only("xl")]: { textAlign: "center" },
    [theme.breakpoints.down("sm")]: { display: "none" },
  },
  iconBtn: {
    "&:hover": {
      color: "#d1495b",
    },
  },
}));

function NotificationAccordions({ notifications, onReadClick, onDeleteClick }) {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const isEnglish = i18n.language.slice(0, 2) === "en" ? true : false;

  importScript(
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
  );

  const handleChange = (notification) => (event, isExpanded) => {
    setExpanded(isExpanded ? notification.notificationID : false);
    notification.NotificationStatus === "Unread"
      ? onReadClick(notification)
      : null;
  };

  return (
    <div>
      <div
        id="google_translate_element"
        style={{ display: isEnglish ? "none" : "block" }}
      ></div>
      <NotificationsHeader />
      {notifications.map((notification) => {
        let dateParts = notification.notificationDT.split(" ");
        let displayDate =
          countryCode === "AU"
            ? `${dateParts[1]} ${dateParts[0]}`
            : `${dateParts[0]} ${dateParts[1]}`;

        return (
          <CustomAccordion
            key={notification.notificationID}
            expanded={expanded === notification.notificationID}
            onChange={handleChange(notification)}
          >
            <CustomAccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-label="Expand"
              aria-controls="additional-actions1-content"
              id="additional-actions1-header"
            >
              <Grid
                container
                direction="row"
                spacing={0}
                justifyContent="flex-start"
                alignItems="center"
              >
                <Grid item xs={1} style={{ textAlign: "center" }}>
                  {notification.NotificationStatus === "Unread" ? (
                    <Tooltip title={t("notifications.messageTooltip")}>
                      <LensIcon className={classes.unreadIcon} />
                    </Tooltip>
                  ) : (
                    <LensIcon className={classes.readIcon} />
                  )}
                </Grid>
                <Grid item xs={8} sm={7} md={4} lg={3} xl={2}>
                  <Typography
                    dangerouslySetInnerHTML={{
                      __html:
                        notification?.notificationSubject?.length > 55
                          ? notification?.notificationSubject?.slice(0, 55) +
                            "..."
                          : notification?.notificationSubject,
                    }}
                  />
                </Grid>
                <Grid
                  item
                  md={4}
                  lg={6}
                  xl={7}
                  className={classes.hideSmItem}
                  style={{ height: 24, overflow: "hidden" }}
                >
                  <Typography
                    dangerouslySetInnerHTML={{
                      __html:
                        notification?.notificationBody
                          .slice(0, 160)
                          .replace(/\\n/g, " ") + "...",
                    }}
                  />
                </Grid>
                <Grid item sm={1} className={classes.alignGridItem}>
                  <Tooltip title={t("notifications.deleteTooltip")}>
                    <FormControlLabel
                      aria-label="Delete"
                      onClick={(event) => event.stopPropagation()}
                      onFocus={(event) => event.stopPropagation()}
                      control={
                        <IconButton
                          aria-label="delete"
                          className={classes.iconBtn}
                          onClick={() => onDeleteClick(notification)}
                          size="large"
                        >
                          <DeleteForeverIcon />
                        </IconButton>
                      }
                    />
                  </Tooltip>
                </Grid>
                <Grid item xs={3} md={2} lg={1} style={{ textAlign: "right" }}>
                  <Typography>{displayDate}</Typography>
                </Grid>
              </Grid>
            </CustomAccordionSummary>
            <CustomAccordionDetails>
              <Grid container direction="column">
                <Grid item>
                  <Typography variant="h5" style={{ color: "#00798c" }}>
                    {t("notifications.messageHeader")}:
                  </Typography>
                </Grid>
                <Grid item>
                  <div style={{ marginTop: 5 }}>
                    {notification?.notificationBody
                      .split("\\n")
                      .map((i, key) => {
                        return (
                          <div key={key} style={{ minHeight: 20 }}>
                            <div
                              dangerouslySetInnerHTML={{
                                __html: i.length > 0 ? i : "&nbsp;",
                              }}
                            />
                          </div>
                        );
                      })}
                  </div>
                </Grid>
                <Grid
                  item
                  className={classes.showXsItem}
                  style={{ textAlign: "center" }}
                >
                  <Divider style={{ marginTop: 10 }} />
                  <Button
                    size="medium"
                    variant="contained"
                    color="secondary"
                    style={{ marginTop: 10 }}
                    startIcon={
                      <DeleteForeverIcon style={{ color: "#d1495b" }} />
                    }
                    onClick={() => onDeleteClick(notification)}
                  >
                    {t("notifications.deleteButton")}
                  </Button>
                </Grid>
              </Grid>
            </CustomAccordionDetails>
          </CustomAccordion>
        );
      })}
    </div>
  );
}

NotificationAccordions.propTypes = {
  notifications: PropTypes.array.isRequired,
  onReadClick: PropTypes.func.isRequired,
  onDeleteClick: PropTypes.func.isRequired,
};

export default NotificationAccordions;
