import React from "react";
import { toast } from "react-toastify";
import { Link as RouterLink, Redirect } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { langConversionHelper } from "@/_helpers";
import {
  deleteAppointment,
  loadAppointments,
} from "../_redux/actions/appointmentActions";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import { loadDocuments } from "../_redux/actions/documentActions";

const useStyles = makeStyles((theme) => ({
  content: { flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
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
    height: 340,
    width: 320,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  customIcon: {
    color: "#76bc21",
    height: 90,
    width: 90,
    opacity: 0.2,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 16,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  customTypo2: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 36,
    marginTop: -10,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  labelHolder: {
    textAlign: "left",
    paddingTop: 4,
  },
  labelTypo: {
    fontSize: 20,
    fontWeight: 600,
  },
}));

function AppointmentCancelConfirm({
  appointments,
  deleteAppointment,
  loadAppointments,
  loadDocuments,
  ...props
}) {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  if (props.location.apptProps === undefined) {
    return <Redirect to="/appointments" />;
  }
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const appt = props.location.apptProps.appt;
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  let month = appt.appointmentDate.substr(0, appt.appointmentDate.indexOf(" "));
  if (i18n.language !== "en")
    month = langConversionHelper.monthAbbrevConversion(month, i18n.language);
  let date = appt.appointmentDate.substr(appt.appointmentDate.indexOf(" ") + 1);

  const handleCancelAppt = async () => {
    toast.success(t("appointments.cancelSuccess"));

    let currentData = { appointmentStatusID: 5 };
    let newData = {
      ...appt,
      ...currentData,
    };

    try {
      await deleteAppointment(newData, appointments.length);
      //reload documents if appt = install
      //if (newData.appointmentTypeID === 1 || newData.appointmentTypeID === 6) {
      loadDocuments(user.clientID, user.userId, user.languageID);
      //}
    } catch (error) {
      toast.error(t("appointments.cancelFail") + " " + error);
      loadAppointments(user.clientID);
    }
  };

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      <Grid
        container
        direction="row"
        className={classes.topGrid}
        justifyContent={isXtraSmall ? "center" : "flex-start"}
      >
        <Paper className={classes.paper} elevation={2}>
          <Grid container direction="column" style={{ marginBottom: 10 }}>
            <Grid item>
              <Typography className={classes.cardHeader}>
                {t("appointments.cancel")}{" "}
                {i18n.language.startsWith("en")
                  ? appt.appointmentType === "Calibration"
                    ? "Monitoring"
                    : appt.appointmentType
                  : langConversionHelper.appointmentConversion(
                      appt.appointmentType === "Calibration"
                        ? "Monitoring"
                        : appt.appointmentType,
                      i18n.language
                    )}
              </Typography>
            </Grid>
          </Grid>
          <Grid container direction="row" justifyContent="flex-start">
            <Grid item xs={4} style={{ textAlign: "center" }}>
              <InsertInvitationIcon className={classes.customIcon} />
              <Typography className={classes.customTypo}>{month}</Typography>
              <Typography className={classes.customTypo2}>{date}</Typography>
            </Grid>
            <Grid item xs={1}>
              <Divider
                orientation="vertical"
                style={{
                  backgroundColor: "rgba(28,53,94,0.8)",
                  marginTop: 3,
                  marginLeft: 11,
                  width: 2,
                }}
              />
            </Grid>
            <Grid item xs={7} className={classes.labelHolder}>
              <Typography className={classes.labelTypo}>
                {appt.appointmentTime}
              </Typography>
              {(appt?.deviceType === "IID" || appt?.deviceType === "ISA") ? (
                <Typography className={classes.labelTypoAlt}>
                  {appt.vehYear} {appt.make} {appt.model}
                </Typography>
              ) : (
                <Typography className={classes.labelTypoAlt}>
                  {t("home.PAM")}
                </Typography>
              )}
            </Grid>
          </Grid>
          <Grid container direction="column">
            <Grid item>
              <Typography
                style={{
                  marginTop: "10px",
                  color: "red",
                  fontSize: "0.95rem",
                }}
              >
                * {t("appointments.cancelWarning")}
              </Typography>
            </Grid>
          </Grid>
          <Grid
            container
            direction="row"
            justifyContent="space-evenly"
            style={{ marginTop: 20 }}
          >
            <Grid item>
              <Button
                component={RouterLink}
                to={{ pathname: "appointments", apptProps: { props } }}
                size="medium"
                variant="contained"
                color="primary"
                style={{ width: 120, height: 40 }}
                onClick={() => {
                  handleCancelAppt();
                }}
              >
                {t("appointments.cancel")}
              </Button>
            </Grid>
            <Grid item>
              <Button
                component={RouterLink}
                to="appointments"
                size="medium"
                variant="contained"
                color="secondary"
                style={{ width: 120, height: 40 }}
              >
                {t("appointments.keep")}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    </div>
  );
}

AppointmentCancelConfirm.propTypes = {
  location: PropTypes.object.isRequired,
  appointments: PropTypes.array.isRequired,
  deleteAppointment: PropTypes.func.isRequired,
  loadAppointments: PropTypes.func.isRequired,
  loadDocuments: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return { appointments: state.appointments };
}

const mapDispatchToProps = {
  deleteAppointment,
  loadAppointments,
  loadDocuments,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(AppointmentCancelConfirm);
