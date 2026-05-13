import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { loadNotifications } from "../_redux/actions/notificationActions";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import MailOutlineIcon from "@mui/icons-material/MailOutline";
import HeadsetMicOutlinedIcon from "@mui/icons-material/HeadsetMicOutlined";
import QuestionAnswerOutlinedIcon from "@mui/icons-material/QuestionAnswerOutlined";
import five9chatConfig, { applyFive9WidgetClass } from "./chat";

const useStyles = makeStyles((theme) => ({
  content: { flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
  topGrid: {
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("md")]: {
      paddingTop: theme.spacing(4),
      alignContent: "center",
    },
  },
  cardSpace: {
    margin: 24,
  },
  headerPaper: {
    height: 90,
    width: 90,
    backgroundColor: "#1c355e",
    zIndex: 9,
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "center",
    minHeight: 320,
    width: 200,
    marginTop: -50,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    marginTop: 55,
  },
  cardHeaderEs: {
    variant: "h1",
    fontSize: 16,
    marginTop: 55,
  },
  headerImage: {
    width: 70,
    height: 70,
  },
  divideMe: {
    marginTop: 10,
    marginBottom: 10,
  },
  cardButton: {
    width: 160,
    height: 36,
    color: "#76bc21",
    fontWeight: 600,
    textTransform: "none",
    fontSize: 16,
  },
}));

function HelpPage({ notifications, onNotificationsUpdate, loadNotifications }) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  // const countryCode = "AU";
  const classes = useStyles();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const email =
    countryCode === "USA"
      ? "client.portalsupport@lifesafer.com"
      : "info@lifesaferinterlockAUS.com";
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isMountedRef = useRef(null);
  const { t, i18n } = useTranslation();
  const phoneHref =
    countryCode === "USA"
      ? "tel:+1-800-634-3077"
      : t("brandInfo.brandPhoneHref.AU");
  const phoneNumber =
    countryCode === "USA" ? "(800) 634-3077" : t("brandInfo.brandPhone.AU");
  document.title = "LifeSafer - Help";

  useEffect(() => {
    isMountedRef.current = true;
    if (notifications[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }

    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (notifications[0].CurrentState !== "Undefined") {
      const unread = notifications.filter(
        (x) => x.NotificationStatus === "Unread"
      ).length;
      onNotificationsUpdate(unread);
    }
  }, [notifications]);

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      <Grid
        container
        direction="row"
        className={classes.topGrid}
        justifyContent={isXtraSmall ? "center" : "flex-start"}
      >
        {countryCode === "USA" && (
          <Grid item className={classes.cardSpace}>
            <Grid container direction="column" className={classes.topGrid}>
              <Grid item>
                <Grid container style={{ width: 200 }}>
                  <Grid
                    item
                    className={classes.headerPaper}
                    component={Paper}
                    elevation={2}
                    style={{ marginLeft: 55 }}
                  >
                    <QuestionAnswerOutlinedIcon
                      className={classes.headerImage}
                      style={{ marginTop: 10, marginLeft: 10, color: "#fff" }}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid item>
                <Grid container direction="column">
                  <Grid item>
                    <Paper className={classes.paper} elevation={2}>
                      <Grid container direction="column">
                        <Grid item>
                          <Typography
                            className={
                              i18n.language === "en"
                                ? classes.cardHeader
                                : classes.cardHeaderEs
                            }
                          >
                            {t("help.chatTitle")}
                          </Typography>
                        </Grid>
                        <Divider className={classes.divideMe} />
                        <Grid item>
                          <Typography style={{ fontSize: 16 }}>
                            {t("help.chatMessage")}
                          </Typography>
                        </Grid>

                        <Grid
                          item
                          style={
                            i18n.language === "es"
                              ? { marginTop: 20, marginBottom: 10 }
                              : {
                                  marginTop: 20,
                                  marginBottom: 20,
                                }
                          }
                        >
                          <Typography
                            variant="h6"
                            style={{
                              wordWrap: "break-word",
                              width: 168,
                              fontSize: 16,
                            }}
                          >
                            {t("help.chatSubMessage")}
                          </Typography>
                        </Grid>
                        <Grid item style={{ marginTop: 4 }}>
                          <Button
                            onClick={openChat}
                            size="medium"
                            variant="contained"
                            color="secondary"
                            className={classes.cardButton}
                            style={
                              i18n.language === "es"
                                ? {
                                    fontSize: 14,
                                    padding: 6,
                                  }
                                : {}
                            }
                          >
                            {t("help.chatButton")}
                          </Button>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        )}

        {countryCode === "AU" ? (
          <>
            <Grid item className={classes.cardSpace}>
              <Grid container direction="column" className={classes.topGrid}>
                <Grid item>
                  <Grid container style={{ width: 200 }}>
                    <Grid
                      item
                      className={classes.headerPaper}
                      component={Paper}
                      elevation={2}
                      style={{ marginLeft: 55 }}
                    >
                      <HeadsetMicOutlinedIcon
                        className={classes.headerImage}
                        style={{ marginTop: 10, marginLeft: 10, color: "#fff" }}
                      />
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item>
                  <Grid container direction="column">
                    <Grid item>
                      <Paper className={classes.paper} elevation={2}>
                        <Grid container direction="column">
                          <Grid item>
                            <Typography
                              className={
                                i18n.language === "en"
                                  ? classes.cardHeader
                                  : classes.cardHeaderEs
                              }
                            >
                              {t("help.contactUs")}
                            </Typography>
                          </Grid>
                          <Divider className={classes.divideMe} />
                          <Grid item>
                            <Typography
                              style={
                                i18n.language.startsWith("es")
                                  ? { fontSize: 13 }
                                  : {}
                              }
                            >
                              {user.firstName}
                              {t("help.contactUsMessage")}
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            style={{ marginTop: 10, marginBottom: 10 }}
                          >
                            <Typography
                              variant="h6"
                              style={
                                i18n.language.startsWith("es")
                                  ? { fontSize: 14 }
                                  : {}
                              }
                            >
                              {t("help.contactUsCallClick")}
                            </Typography>
                          </Grid>
                          <Grid item>
                            <Button
                              href={phoneHref}
                              size="medium"
                              variant="contained"
                              color="secondary"
                              className={classes.cardButton}
                            >
                              {phoneNumber}
                            </Button>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            <Grid item className={classes.cardSpace}>
              <Grid container direction="column" className={classes.topGrid}>
                <Grid item>
                  <Grid container style={{ width: 200 }}>
                    <Grid
                      item
                      className={classes.headerPaper}
                      component={Paper}
                      elevation={2}
                      style={{ marginLeft: 55 }}
                    >
                      <MailOutlineIcon
                        className={classes.headerImage}
                        style={{ marginTop: 10, marginLeft: 10, color: "#fff" }}
                      />
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item>
                  <Grid container direction="column">
                    <Grid item>
                      <Paper className={classes.paper} elevation={2}>
                        <Grid container direction="column">
                          <Grid item>
                            <Typography
                              className={
                                i18n.language === "en"
                                  ? classes.cardHeader
                                  : classes.cardHeaderEs
                              }
                            >
                              {t("help.emailUs")}
                            </Typography>
                          </Grid>
                          <Divider className={classes.divideMe} />
                          <Grid item>
                            <Typography>{t("help.emailUsMessage")}</Typography>
                          </Grid>
                          <Grid
                            item
                            style={
                              i18n.language === "es"
                                ? { marginTop: 20, marginBottom: 10 }
                                : {
                                    marginTop: 10,
                                    marginBottom: 10,
                                  }
                            }
                          >
                            <Typography
                              variant="h6"
                              style={{
                                wordWrap: "break-word",
                                width: 168,
                                fontSize: 16,
                              }}
                            >
                              {email}
                            </Typography>
                          </Grid>
                          <Grid item style={{ marginTop: 4 }}>
                            <Button
                              href={`mailto:${email}?cc=${user.email}&subject=Client Portal Issue - Client: ${user.firstName} ${user.lastName} (${user.clientID})`}
                              size="medium"
                              variant="contained"
                              color="secondary"
                              className={classes.cardButton}
                              style={
                                i18n.language === "es"
                                  ? {
                                      fontSize: 14,
                                      padding: 6,
                                    }
                                  : {}
                              }
                            >
                              {t("help.emailUs")}
                            </Button>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </>
        ) : (
          <>
            <Grid item className={classes.cardSpace}>
              <Grid container direction="column" className={classes.topGrid}>
                <Grid item>
                  <Grid container style={{ width: 200 }}>
                    <Grid
                      item
                      className={classes.headerPaper}
                      component={Paper}
                      elevation={2}
                      style={{ marginLeft: 55 }}
                    >
                      <MailOutlineIcon
                        className={classes.headerImage}
                        style={{ marginTop: 10, marginLeft: 10, color: "#fff" }}
                      />
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item>
                  <Grid container direction="column">
                    <Grid item>
                      <Paper className={classes.paper} elevation={2}>
                        <Grid container direction="column">
                          <Grid item>
                            <Typography
                              className={
                                i18n.language === "en"
                                  ? classes.cardHeader
                                  : classes.cardHeaderEs
                              }
                            >
                              {t("help.emailUs")}
                            </Typography>
                          </Grid>
                          <Divider className={classes.divideMe} />
                          <Grid item>
                            <Typography>{t("help.emailUsMessage")}</Typography>
                          </Grid>
                          <Grid
                            item
                            style={
                              i18n.language === "es"
                                ? { marginTop: 20, marginBottom: 10 }
                                : {
                                    marginTop: 10,
                                    marginBottom: 10,
                                  }
                            }
                          >
                            <Typography
                              variant="h6"
                              style={{
                                wordWrap: "break-word",
                                width: 168,
                                fontSize: 16,
                              }}
                            >
                              {email}
                            </Typography>
                          </Grid>
                          <Grid item style={{ marginTop: 4 }}>
                            <Button
                              href={`mailto:${email}?cc=${user.email}&subject=Client Portal Issue - Client: ${user.firstName} ${user.lastName} (${user.clientID})`}
                              size="medium"
                              variant="contained"
                              color="secondary"
                              className={classes.cardButton}
                              style={
                                i18n.language === "es"
                                  ? {
                                      fontSize: 14,
                                      padding: 6,
                                    }
                                  : {}
                              }
                            >
                              {t("help.emailUs")}
                            </Button>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            <Grid item className={classes.cardSpace}>
              <Grid container direction="column" className={classes.topGrid}>
                <Grid item>
                  <Grid container style={{ width: 200 }}>
                    <Grid
                      item
                      className={classes.headerPaper}
                      component={Paper}
                      elevation={2}
                      style={{ marginLeft: 55 }}
                    >
                      <HeadsetMicOutlinedIcon
                        className={classes.headerImage}
                        style={{ marginTop: 10, marginLeft: 10, color: "#fff" }}
                      />
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item>
                  <Grid container direction="column">
                    <Grid item>
                      <Paper className={classes.paper} elevation={2}>
                        <Grid container direction="column">
                          <Grid item>
                            <Typography
                              className={
                                i18n.language === "en"
                                  ? classes.cardHeader
                                  : classes.cardHeaderEs
                              }
                            >
                              {t("help.contactUs")}
                            </Typography>
                          </Grid>
                          <Divider className={classes.divideMe} />
                          <Grid item>
                            <Typography
                              style={
                                i18n.language.startsWith("es")
                                  ? { fontSize: 13 }
                                  : {}
                              }
                            >
                              {user.firstName}
                              {t("help.contactUsMessage")}
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            style={{ marginTop: 10, marginBottom: 10 }}
                          >
                            <Typography
                              variant="h6"
                              style={
                                i18n.language.startsWith("es")
                                  ? { fontSize: 14 }
                                  : {}
                              }
                            >
                              {t("help.contactUsCallClick")}
                            </Typography>
                          </Grid>
                          <Grid item>
                            <Button
                              href={phoneHref}
                              size="medium"
                              variant="contained"
                              color="secondary"
                              className={classes.cardButton}
                            >
                              {phoneNumber}
                            </Button>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </>
        )}
      </Grid>
    </div>
  );
}

function openChat() {
  window.Five9SocialWidget.addWidget(five9chatConfig);
  applyFive9WidgetClass();
  let fiveNineChatButton = document.getElementById("five9-maximize-button");
  fiveNineChatButton.click();
}

HelpPage.propTypes = {
  notifications: PropTypes.array.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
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

export default connect(mapStateToProps, mapDispatchToProps)(HelpPage);
