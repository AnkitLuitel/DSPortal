import React, { useState } from "react";
import { Link as RouterLink, Redirect } from "react-router-dom";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import CloseIcon from "@mui/icons-material/Close";
import { connect } from "react-redux";
import { ConfirmationDialog } from "@/_components";
import { history } from "@/_helpers";

const CloseButton = withStyles({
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

const CardButton = withStyles({
  root: {
    padding: 0,
    borderRadius: 0,
    textTransform: "none",
  },
  label: {
    padding: 0,
  },
})(Button);

const useStyles = makeStyles((theme) => ({
  content: { flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
  topGrid: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(2),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(2),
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
    height: 270,
    width: 200,
    marginTop: -50,
    "&:hover": {
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
    },
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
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
}));

function AppointmentCancel(props) {
  const [showLockoutModal, setShowLockoutModal] = useState(false);
  const isLockOut =
    props.location.apptProps.appt.appointmentType === "Lock Out";
  const classes = useStyles();
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const { t } = useTranslation();
  document.title = "LifeSafer - Appointments";

  if (props.location.apptProps === undefined) {
    return <Redirect to="/appointments" />;
  }

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      <Grid
        container
        item
        xs={11}
        justifyContent="flex-end"
        style={{ paddingTop: 20 }}
      >
        <CloseButton
          component={RouterLink}
          to="appointments"
          variant="contained"
          startIcon={
            <CloseIcon style={{ fontSize: "1.5em", marginLeft: 13 }} />
          }
          style={{ width: 36, height: 36 }}
        />
      </Grid>

      <Grid
        container
        direction="row"
        className={classes.topGrid}
        justifyContent={isXtraSmall ? "center" : "flex-start"}
      >
        <Grid item className={classes.cardSpace}>
          <CardButton
            onClick={isLockOut ? () => setShowLockoutModal(true) : undefined}
            component={isLockOut ? undefined : RouterLink}
            to={
              isLockOut
                ? undefined
                : {
                    pathname: "schedule",
                    apptProps: props.location.apptProps,
                    cleanProps: { dirty: false },
                  }
            }
            style={{ backgroundColor: "transparent" }}
          >
            <Grid container direction="column">
              <Grid item>
                <Grid container style={{ width: 200 }}>
                  <Grid
                    item
                    className={classes.headerPaper}
                    component={Paper}
                    elevation={2}
                    style={{ marginLeft: 55 }}
                  >
                    <img
                      className={classes.headerImage}
                      src={"./src/_images/calendar_fff.png"}
                      alt="LifeSafer"
                      style={{ marginTop: 10, marginLeft: 10 }}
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
                          <Typography className={classes.cardHeader}>
                            {t("appointments.reschedule")}
                          </Typography>
                        </Grid>
                        <Divider className={classes.divideMe} />
                        <Grid item>
                          <Typography>
                            {t("appointments.rescheduleMessage")}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardButton>
        </Grid>
        <Grid item className={classes.cardSpace}>
          <CardButton
            component={RouterLink}
            to="help"
            style={{ backgroundColor: "transparent" }}
          >
            <Grid container direction="column">
              <Grid item>
                <Grid container style={{ width: 200 }}>
                  <Grid
                    item
                    className={classes.headerPaper}
                    component={Paper}
                    elevation={2}
                    style={{ marginLeft: 55 }}
                  >
                    <img
                      className={classes.headerImage}
                      src={"./src/_images/contact_us_fff.png"}
                      alt="LifeSafer"
                      style={{ marginTop: 10, marginLeft: 10 }}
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
                          <Typography className={classes.cardHeader}>
                            {t("help.contactUs")}
                          </Typography>
                        </Grid>
                        <Divider className={classes.divideMe} />
                        <Grid item>
                          <Typography style={{ fontSize: 14 }}>
                            {t("appointments.contactUsMessage")}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardButton>
        </Grid>
        <Grid item className={classes.cardSpace}>
          <CardButton
            component={RouterLink}
            to={{
              pathname: "cancelconfirm",
              apptProps: props.location.apptProps,
            }}
            style={{ backgroundColor: "transparent" }}
          >
            <Grid container direction="column">
              <Grid item>
                <Grid container style={{ width: 200 }}>
                  <Grid
                    item
                    className={classes.headerPaper}
                    component={Paper}
                    elevation={2}
                    style={{ marginLeft: 55 }}
                  >
                    <img
                      className={classes.headerImage}
                      src={"./src/_images/cancel_appt_fff.png"}
                      alt="LifeSafer"
                      style={{ marginTop: 10, marginLeft: 10 }}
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
                          <Typography className={classes.cardHeader}>
                            {t("appointments.cancel")}
                          </Typography>
                        </Grid>
                        <Divider className={classes.divideMe} />
                        <Grid item>
                          <Typography>
                            {t("appointments.cancelMessagePart1")}
                          </Typography>
                          <Typography
                            style={{
                              fontStyle: "italic",
                              color: "red",
                              fontSize: ".9rem",
                            }}
                          >
                            *{t("appointments.cancelMessagePart2")}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardButton>
        </Grid>
      </Grid>
      <ConfirmationDialog
        title={t("help.contactUs")}
        open={showLockoutModal}
        setOpen={setShowLockoutModal}
        confirmBtnLabel={"OK"}
        onConfirm={() => {
          history.push("/help");
        }}
        cancelBtnLabel={"Hidden"}
      >
        {t("help.lockout")}
      </ConfirmationDialog>
    </div>
  );
}

AppointmentCancel.propTypes = {
  location: PropTypes.object.isRequired,
  devices: PropTypes.array.isRequired,
};

function mapStateToProps(state) {
  return {
    devices: state.devices,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(AppointmentCancel);
