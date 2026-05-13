import React, { useState, useEffect, useRef } from "react";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { loadStates } from "../_redux/actions/dataListActions";
import { loadDevices } from "../_redux/actions/deviceActions";
import { loadVehicle } from "../_redux/actions/vehicleActions";
import {
  loadAppointments,
  resetLocations,
  resetAvailableDates,
  resetAvailableHours,
} from "../_redux/actions/appointmentActions";
import { loadNotifications } from "../_redux/actions/notificationActions";
import { ConfirmationDialog, PageLoader } from "@/_components";
import { history } from "@/_helpers";
import AppointmentBuilder from "./AppointmentBuilder";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import AddIcon from "@mui/icons-material/Add";
import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import { LifeSafer } from "../_helpers/BrandConstants";
import { loadDocuments } from "../_redux/actions/documentActions";

const useStyles = makeStyles((theme) => ({
  root: { display: "flex", flexGrow: 1 },
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(2),
    },
  },
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 320,
    width: 320,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  customIconNoAppt: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1,
  },
  customTypoNoAppt: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -140,
  },
  scheduleButton: {
    [theme.breakpoints.up("sm")]: {
      paddingBottom: "30px",
    },
    [theme.breakpoints.down("sm")]: {
      paddingBottom: "20px",
      textAlign: "center",
    },
  },
}));

function AppointmentPage({
  devices,
  vehicle,
  appointments,
  notifications,
  locations,
  availableDates,
  availableHours,
  loadNotifications,
  onNotificationsUpdate,
  loadAppointments,
  loadVehicle,
  loadDevices,
  resetLocations,
  resetAvailableDates,
  resetAvailableHours,
  states,
  loadStates,
  loadDocuments,
  documents,
  ...props
}) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const classes = useStyles();
  const cookies = new Cookies();
  const { t } = useTranslation();
  const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  document.title = "LifeSafer - Appointments";
  const [lockedOutPopup, setLockedOutPopup] = useState(false);
  const [within24HourPopup, setWithin24HourPopup] = useState(false);
  const [installApptPopup, setInstallApptPopup] = useState(false);
  const [undefinedAppt, setUndefinedApptPopup] = useState(false);
  const handleRedirectToHelp = () => {
    history.push("/help");
  };

  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setShowLoader(false);
    }, 1000);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    if (
      props.location.lockOutProps !== undefined &&
      props.location.lockOutProps.lockOut !== undefined
    ) {
      setLockedOutPopup(props.location.lockOutProps.lockOut);
    }
    if (
      states === undefined ||
      states[0] === undefined ||
      states[0].CurrentState === "Undefined"
    ) {
      let countryId = countryCode === "USA" ? 1 : 4;
      const entryType = cookies.get("lsEnrollmentEntryType");
      const isTest = entryType === "Test";
      if (isMountedRef.current) {
        loadStates({
          PortalId: 2,
          CountryId: countryId,
          BrandIdentifier: LifeSafer,
          IncludeTest: isTest,
        });
      }
    }
    if (appointments[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadAppointments(user.clientID).catch((error) => {
          console.log("Loading appointments failed! " + error);
        });
      }
    }
    if (vehicle[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadVehicle(user.clientID, user.userId).catch((error) => {
          console.log("Loading vehicle failed! " + error);
        });
      }
    }
    if (devices[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadDevices(user.clientID).catch((error) => {
          console.log("Loading devices failed! " + error);
        });
      }
    }
    if (notifications[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }
    if (documents[0]?.CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadDocuments(user.clientID, user.userId, user.languageID).catch(
          (error) => {
            console.log("Loading documents failed! " + error);
          },
        );
      }
    }

    // Clear cookies with installation info
    cookies.remove("lifesaferInstallApt", { path: "/" });

    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (notifications[0].CurrentState !== "Undefined") {
      const unread = notifications.filter(
        (x) => x.NotificationStatus === "Unread",
      ).length;
      onNotificationsUpdate(unread);
    }
    resetLocations();
    resetAvailableDates();
    resetAvailableHours();
  }, [notifications, locations, availableDates, availableHours]);

  function updateWithin24Hours() {
    setWithin24HourPopup(true);
  }

  function updateInstallAppt() {
    setInstallApptPopup(true);
  }

  function updateUndefinedAppt() {
    setUndefinedApptPopup(true);
  }

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      {appointments[0].CurrentState === "Undefined" ||
      devices[0].CurrentState === "Undefined" ||
      showLoader ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : (
        <>
          {user.isFranchise === true ? null : (
            <>
              <Grid item className={classes.scheduleButton}>
                <Button
                  component={RouterLink}
                  to={{
                    pathname: "schedule",
                    cleanProps: { dirty: false },
                  }}
                  size="medium"
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon style={{ fontSize: "3em" }} />}
                  style={{ width: 200, height: 50 }}
                  disabled={
                    (devices[0] === undefined ||
                      devices[0].CurrentState === "Undefined" ||
                      devices[0].CurrentState === "None") &&
                    appointments[0] !== undefined &&
                    appointments[0].CurrentState !== "Undefined" &&
                    appointments[0].CurrentState !== "None"
                  }
                >
                  {devices[0] === undefined ||
                  devices[0].CurrentState === "Undefined" ||
                  devices[0].CurrentState === "None" ? (
                    <>{t("appointments.scheduleInstButton")}</>
                  ) : (
                    <>{t("appointments.scheduleApptButton")}</>
                  )}
                </Button>
              </Grid>
            </>
          )}
          <Grid
            container
            className={classes.root}
            direction="row"
            justifyContent={isXtraSmall ? "center" : "flex-start"}
          >
            {appointments[0].appointmentDate !== undefined ? (
              <AppointmentBuilder
                appointments={appointments}
                within24BtnClick={updateWithin24Hours}
                updateInstallAppt={updateInstallAppt}
                undefinedApptBtnClick={updateUndefinedAppt}
              />
            ) : (
              <Paper className={classes.paper} elevation={2}>
                <Grid container direction="column">
                  <Grid item>
                    <Typography className={classes.cardHeader}>
                      {t("home.upcomingAppointments")}
                    </Typography>
                  </Grid>
                  <Grid item style={{ marginTop: 25, textAlign: "center" }}>
                    <InsertInvitationIcon
                      className={classes.customIconNoAppt}
                    />
                    <Typography className={classes.customTypoNoAppt}>
                      {t("home.noAppointments")}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}
          </Grid>
        </>
      )}

      <Grid container direction="row">
        <Grid item>
          <ConfirmationDialog
            title="Contact Us - Lock Out"
            confirmBtnLabel={"OK"}
            cancelBtnLabel={"Hidden"}
            open={lockedOutPopup}
            setOpen={setLockedOutPopup}
            onConfirm={() => handleRedirectToHelp()}
          >
            You have scheduled a lock out appointment for your ignition
            interlock device, please contact us to get your device lock out code
            so you can visit our service center.
          </ConfirmationDialog>
        </Grid>
      </Grid>
      <Grid container direction="row">
        <Grid item>
          <ConfirmationDialog
            title={t("help.contactUs")}
            confirmBtnLabel={"OK"}
            cancelBtnLabel={"Hidden"}
            open={within24HourPopup}
            setOpen={setWithin24HourPopup}
            onConfirm={() => handleRedirectToHelp()}
          >
            {t("appointments.within4Message")}
          </ConfirmationDialog>
        </Grid>
      </Grid>
      <Grid container direction="row">
        <Grid item>
          <ConfirmationDialog
            title={t("help.contactUs")}
            confirmBtnLabel={"OK"}
            cancelBtnLabel={"Hidden"}
            open={undefinedAppt}
            setOpen={setUndefinedApptPopup}
            onConfirm={() => handleRedirectToHelp()}
          >
            {t("appointments.undefinedApptMessage")}
          </ConfirmationDialog>
        </Grid>
      </Grid>
      <Grid container direction="row">
        <Grid item>
          <ConfirmationDialog
            title={t("help.contactUs")}
            confirmBtnLabel={"OK"}
            cancelBtnLabel={"Cancel"}
            open={installApptPopup}
            setOpen={setInstallApptPopup}
            onConfirm={() => handleRedirectToHelp()}
          >
            {t("appointments.cantChangeMessage")}
          </ConfirmationDialog>
        </Grid>
      </Grid>
    </div>
  );
}

AppointmentPage.propTypes = {
  devices: PropTypes.array,
  vehicle: PropTypes.array,
  locations: PropTypes.array,
  availableDates: PropTypes.array,
  availableHours: PropTypes.array,
  appointments: PropTypes.array.isRequired,
  notifications: PropTypes.array.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
  loadAppointments: PropTypes.func.isRequired,
  loadDevices: PropTypes.func.isRequired,
  loadVehicle: PropTypes.func.isRequired,
  resetLocations: PropTypes.func.isRequired,
  resetAvailableDates: PropTypes.func.isRequired,
  resetAvailableHours: PropTypes.func.isRequired,
  location: PropTypes.object,
  states: PropTypes.array,
  loadStates: PropTypes.func.isRequired,
  documents: PropTypes.array,
  loadDocuments: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    devices: state.devices,
    vehicle: state.vehicle,
    appointments: state.appointments,
    notifications: state.notifications,
    locations: state.locations,
    availableDates: state.availableDates,
    availableHours: state.availableHours,
    states: state.states,
    documents: state.documents,
  };
}

const mapDispatchToProps = {
  loadDevices,
  loadVehicle,
  loadAppointments,
  resetLocations,
  resetAvailableDates,
  resetAvailableHours,
  loadNotifications,
  loadStates,
  loadDocuments,
};

export default connect(mapStateToProps, mapDispatchToProps)(AppointmentPage);
