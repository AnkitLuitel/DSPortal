import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import { PageLoader } from "@/_components";
import { appointmentTypes, langConversionHelper } from "@/_helpers";
import { loadAvailableServices } from "../_redux/actions/appointmentActions";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import ButtonBase from "@mui/material/ButtonBase";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import HeadsetMicOutlinedIcon from "@mui/icons-material/HeadsetMicOutlined";
//import { ImportantDevices } from "@mui/icons-material";
// import Cookies from "universal-cookie";

const useStyles = makeStyles((theme) => ({
  content: { flexGrow: 1 },
  customTypo: {
    textAlign: "left",
    zIndex: 10,
    fontWeight: "bold",
    fontSize: 22,
  },
  customTypoGreen: {
    color: "#76BC21",
    textAlign: "left",
    zIndex: 10,
    fontWeight: "bold",
    fontSize: 22,
  },
  topGrid: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(4),
    },
  },
  cardSpace: {
    [theme.breakpoints.up("sm")]: {
      margin: 24,
    },
    [theme.breakpoints.down("sm")]: {
      marginBottom: 24,
    },
  },
  headerPaper: {
    height: 90,
    width: 90,
    backgroundColor: "#1c355e",
    zIndex: 9,
    marginLeft: 40,
  },
  paper: {
    textAlign: "center",
    marginTop: -50,
    padding: theme.spacing(2),
    height: 320,
    width: 200,
  },
  paperLong: {
    textAlign: "center",
    marginTop: -50,
    padding: theme.spacing(2),
    height: 360,
    width: 200,
  },
  paperAddOn: {
    height: 260,
    "&:hover": {
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
    },
  },
  cardHeader: {
    variant: "h1",
    marginTop: 55,
    fontSize: 20,
  },
  cardHeaderEs: {
    variant: "h1",
    fontSize: 16,
    marginTop: 55,
  },
  cardHeaderAddOn: {
    cursor: "pointer",
  },
  headerImage: {
    width: 70,
    height: 70,
  },
  divideMe: {
    marginTop: 10,
    marginBottom: 10,
    cursor: "pointer",
  },
}));

function AppointmentTypeSelect({
  locations,
  appointments,
  appts,
  LocationID,
  unitType,
  handleSelectAppointmentType,
  selectedDevice,
  selectedVehicle,
  availableServices,
  loadAvailableServices,
  isPastLockout,
  isWithin24Lockout,
  setInstallDevice,
  // deviceTypeLists,
}) {
  // const cookies = new Cookies();
  const [appointmentLocation, setAppointmentLocation] = useState();
  const [selectedAppointmentType, setAppointmentType] = useState();
  const [appointmentTypesList, setAppointmentTypesList] = useState();
  //const [isLockedOut, setIsLockedOut] = useState();
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isMountedRef = useRef(null);
  // const user = cookies.get("lifesaferUser");

  useEffect(() => {
    isMountedRef.current = true;

    if (isMountedRef.current && unitType && LocationID) {
      loadAvailableServices(LocationID, unitType);
    }

    setAppointmentLocation(
      locations.filter((x) => x.locationID === LocationID),
    );

    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (
      availableServices !== undefined &&
      availableServices[0] !== undefined &&
      availableServices[0].CurrentState !== "Undefined"
    ) {
      let lockedUp = false;
      if (selectedVehicle !== undefined) {
        let lockedOut = appointments.filter(
          (x) =>
            x.vehicleID === selectedVehicle.vehicleId &&
            x.appointmentTypeID === 3,
        );
        if (lockedOut.length > 0) {
          lockedUp = true;
          //setIsLockedOut(true);
        }
      } else {
        //setIsLockedOut(false);
      }
      // Get our appointment types list and filter based upon returned info from API
      let apptTypes = appointmentTypes.getAppointmentTypes();
      apptTypes = apptTypes.map((item) => {
        let item2 = availableServices.find(
          (i2) => i2.appointmentTypeID === item.appointmentTypeID,
        );
        return item2 ? { ...item, ...item2 } : item;
      });

      //not scheduling IID installs atm
      let newData = [];
      if (selectedDevice?.unitType === "IID") {
        if (lockedUp === false) {
          // comment for now
          newData = apptTypes.filter(
            (x) => x.serviceID !== 0 && x.appointmentTypeID !== 1
          );
          // newData = apptTypes?.filter((appType) =>
          //   availableServices?.some(
          //     (service) =>
          //       service?.appointmentTypeID === appType?.appointmentTypeID &&
          //       (appType?.installed
          //         ? appType?.Name !== "Installation" &&
          //           (profile[0]?.clientTypeID === 1
          //             ? appType?.deviceType !== "IID"
          //             : profile[0]?.clientTypeID === 5
          //               ? appType?.deviceType !== "PAM"
          //               : appType?.deviceType !== "ISA")
          //         : appType?.Name === "Installation"),
          //   ),
          // );

          // newData = filterAppointmentTypes(apptTypes);
        } else {
          newData = apptTypes.filter(
            (x) =>
              x.serviceID !== 0 &&
              x.appointmentTypeID !== 3 &&
              x.appointmentTypeID !== 1,
          );
        }
      } else {
        if (lockedUp === false) {
          newData = apptTypes.filter(
            (x) => x.serviceID !== 0 && x.appointmentTypeID !== 6,
          );

          // newData = filterAppointmentTypes(apptTypes);
        } else {
          newData = apptTypes.filter(
            (x) =>
              x.serviceID !== 0 &&
              x.appointmentTypeID !== 3 &&
              x.appointmentTypeID !== 6,
          );
        }
      }

      // If client is past the compliance lockout date we need to only allow a calibration appointment
      if (isPastLockout === true) {
        newData = newData.filter((x) => x.serviceID === 4);
      }

      setAppointmentTypesList(newData);
      if (appts !== undefined) {
        setAppointmentType(appts.appt.appointmentTypeID);
      } else {
        setAppointmentType(0);
      }
    }
  }, [availableServices]);

  //   const filterAppointmentTypes = (apptTypes) => {
  //     return apptTypes?.filter((appType) => {
  //       const hasService = availableServices?.some(
  //         (service) => service?.appointmentTypeID === appType?.appointmentTypeID,
  //       );

  //       if (!hasService) return false;

  //       const isInstalled = user?.installed;
  //       // const userDeviceType = profile[0]?.clientTypeID;

  //       if (!isInstalled) {
  //         return appType?.Name === "Installation";
  //       }

  //       // comment for now
  //       // if (userDeviceType === 1) {
  //       //   return appType?.deviceType !== "IID";
  //       // }

  //       // if (userDeviceType === 6) {
  //       //   return appType?.deviceType !== "ISA";
  //       // }

  //       // if (userDeviceType === 5) {
  //       //   return appType?.deviceType !== "PAM";
  //       // }

  //       if (deviceTypeLists?.length) {
  //   const isIncluded = deviceTypeLists.includes(appType?.deviceType);
  //   const isInstallation = appType?.Name === "Installation";

  //   return (
  //    // if device type is included then, Device type with name Installation is excluded.
  //     (isIncluded && !isInstallation) ||
  //     // if device type is not included then, Device type with name Installation should only be shown.
  //     (!isIncluded && isInstallation)
  //   );
  // }

  //       return true;
  //     });
  //   };

  return (
    <div className={classes.content}>
      {appointmentLocation === undefined ||
      selectedAppointmentType === undefined ||
      appointmentTypesList === undefined ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : isPastLockout === true || isWithin24Lockout === true ? (
        <Grid
          container
          direction="row"
          className={classes.topGrid}
          justifyContent={isXtraSmall ? "center" : "flex-start"}
        >
          <Grid item className={classes.cardSpace}>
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
                    <Paper
                      className={
                        i18n.language === "es" || isWithin24Lockout === true
                          ? classes.paperLong
                          : classes.paper
                      }
                      elevation={2}
                    >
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
                              i18n.language === "es" ? { fontSize: 15 } : {}
                            }
                          >
                            {isWithin24Lockout === true
                              ? t("appointments.almostPastDueService")
                              : t("appointments.pastDueService")}
                          </Typography>
                        </Grid>
                        <Grid item style={{ marginTop: 10, marginBottom: 10 }}>
                          <Typography variant="h6">
                            {t("help.contactUsCallClick")}
                          </Typography>
                        </Grid>
                        <Grid item>
                          <Button
                            href="tel:+1-800-634-3077"
                            size="medium"
                            variant="contained"
                            color="secondary"
                            style={{
                              width: 160,
                              height: 36,
                              color: "#76bc21",
                              fontSize: 16,
                              fontWeight: 600,
                            }}
                          >
                            (800) 634-3077
                          </Button>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      ) : (
        <>
          <Grid
            container
            direction="column"
            justifyContent="flex-start"
            alignItems="flex-start"
          >
            <Grid container>
              <Grid item style={{ paddingRight: 10 }}>
                <Typography className={classes.customTypo}>
                  {t("appointments.selectedLocation")}:
                </Typography>
              </Grid>
              <Grid item>
                <Typography className={classes.customTypoGreen}>
                  {appointmentLocation[0]?.displayName}
                </Typography>
              </Grid>
            </Grid>
            {selectedAppointmentType > 0 &&
            appts.appt.appointmentType !== undefined ? (
              <Grid item>
                <Grid container>
                  <Typography className={classes.customTypo}>
                    {t("appointments.selectedService")}:
                  </Typography>
                  <Typography className={classes.customTypoGreen}>
                    {i18n.language.startsWith("en")
                      ? appts.appt.appointmentType === "Calibration"
                        ? "Monitoring"
                        : appts.appt.appointmentType
                      : langConversionHelper.appointmentConversion(
                          appts.appt.appointmentType === "Calibration"
                            ? "Monitoring"
                            : appts.appt.appointmentType,
                          i18n.language,
                        )}
                  </Typography>
                </Grid>
              </Grid>
            ) : null}
          </Grid>

          <Grid
            container
            direction="row"
            className={classes.topGrid}
            justifyContent={isXtraSmall ? "center" : "flex-start"}
          >
            {appointmentTypesList.map((appointmentType) => {
              return (
                <Grid
                  item
                  className={classes.cardSpace}
                  key={appointmentType.appointmentTypeID}
                >
                  <Grid
                    container
                    direction="column"
                    onClick={() => {
                      handleSelectAppointmentType(
                        appointmentType.appointmentTypeID,
                      );
                      setInstallDevice((prev) => {
                        return {
                          ...prev,
                          unitType: appointmentType?.deviceType,
                        };
                      });
                    }}
                  >
                    <Grid item>
                      <Grid container style={{ marginLeft: 15, width: 200 }}>
                        {selectedAppointmentType > 0 &&
                        appointmentType.appointmentTypeID ===
                          selectedAppointmentType ? (
                          <Grid
                            item
                            className={classes.headerPaper}
                            component={Paper}
                            elevation={2}
                            style={{
                              backgroundColor: "#76bc21",
                            }}
                          >
                            <ButtonBase>
                              <img
                                className={classes.headerImage}
                                src={appointmentType.Image}
                                alt={appointmentType.DisplayName}
                                style={{
                                  marginTop: 10,
                                  marginLeft: 10,
                                }}
                              />
                            </ButtonBase>
                          </Grid>
                        ) : (
                          <Grid
                            item
                            className={classes.headerPaper}
                            component={Paper}
                            elevation={2}
                            style={{
                              backgroundColor: "#1c355e",
                            }}
                          >
                            <ButtonBase>
                              <img
                                className={classes.headerImage}
                                src={appointmentType.Image}
                                alt={appointmentType.DisplayName}
                                style={{
                                  marginTop: 10,
                                  marginLeft: 10,
                                }}
                              />
                            </ButtonBase>
                          </Grid>
                        )}
                      </Grid>
                    </Grid>
                    <Grid item>
                      <ButtonBase>
                        <Grid container item direction="row">
                          <Grid item>
                            <Paper
                              className={
                                classes.paper + " " + classes.paperAddOn
                              }
                              elevation={2}
                              // style={
                              //   isPastLockout === true
                              //     ? { backgroundColor: "rgb(209,73,91,0.7)" }
                              //     : null
                              // }
                            >
                              <Grid container direction="column">
                                <Grid item>
                                  <Typography
                                    className={
                                      classes.cardHeader +
                                      " " +
                                      classes.cardHeaderAddOn
                                    }
                                  >
                                    {i18n.language.startsWith("en")
                                      ? appointmentType.DisplayName
                                      : appointmentType.ESDisplayName}
                                  </Typography>
                                </Grid>
                                <Divider className={classes.divideMe} />
                                <Grid item>
                                  <Typography style={{ cursor: "pointer" }}>
                                    {i18n.language.startsWith("en")
                                      ? appointmentType.Description
                                      : appointmentType.ESDescription}
                                  </Typography>
                                </Grid>
                              </Grid>
                            </Paper>
                          </Grid>
                        </Grid>
                      </ButtonBase>
                    </Grid>
                  </Grid>
                </Grid>
              );
            })}
          </Grid>
        </>
      )}
    </div>
  );
}

AppointmentTypeSelect.propTypes = {
  appointments: PropTypes.array.isRequired,
  appts: PropTypes.oneOfType([PropTypes.object,PropTypes.array]),
  selectedDevice: PropTypes.object,
  selectedVehicle: PropTypes.object,
  LocationID: PropTypes.number.isRequired,
  handleSelectAppointmentType: PropTypes.func.isRequired,
  locations: PropTypes.array.isRequired,
  unitType: PropTypes.string,
  availableServices: PropTypes.array,
  loadAvailableServices: PropTypes.func.isRequired,
  isPastLockout: PropTypes.bool,
  isWithin24Lockout: PropTypes.bool,
  profile: PropTypes.array,
  deviceTypeLists: PropTypes.array,
  setInstallDevice: PropTypes.func,
};

function mapStateToProps(state) {
  return {
    appointments: state.appointments,
    locations: state.locations,
    availableServices: state.availableServices,
  };
}

const mapDispatchToProps = { loadAvailableServices };

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AppointmentTypeSelect);
