import React, { useState, useEffect } from "react";
import { Redirect } from "react-router-dom";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import {
  StaticDatePicker,
  LocalizationProvider,
  PickersDay,
} from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, enAU, es } from "date-fns/locale";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";
import { loadDocuments } from "../_redux/actions/documentActions";

import {
  loadAppointments,
  loadAvailableDates,
  saveAppointment,
  createAppointment,
  loadLocation,
  resetLocations,
  resetAvailableDates,
  resetAvailableHours,
  resetAppointments,
} from "../_redux/actions/appointmentActions";
import { PageLoader, RingLoader } from "@/_components";
import { appointmentTypes, history, langConversionHelper } from "@/_helpers";
import AvailableHoursGrid from "./AvailableHours";

import { createTheme, useTheme } from "@mui/material/styles"; //, adaptV4Theme
import makeStyles from "@mui/styles/makeStyles";
import { ThemeProvider } from "@mui/styles";
import { StyledEngineProvider, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";

function renderCustomDay(date, selectedDates, pickersDayProps) {
  return (
    <PickersDay
      sx={{
        color: "#76bc21",
        cursor: "pointer",
        backgroundColor: "white",
        boxShadow: "0 2px 3px rgba(0,0,0,0.2)",
        fontWeight: 600,
        "&:hover": {
          color: "white",
          backgroundColor: "#76bc21",
          boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
        },
        "&.MuiPickersDay-today": {
          border: "none",
        },
        "&.Mui-selected": {
          color: "white",
          backgroundColor: "#76bc21",
        },
        "&.Mui-disabled": {
          boxShadow: "none",
        },
      }}
      {...pickersDayProps}
    />
  );
}

const useStyles = makeStyles((theme) => ({
  content: { flexGrow: 1 },
  calendarContainer: {
    [theme.breakpoints.up("sm")]: { marginLeft: 20 },
    [theme.breakpoints.down("sm")]: { marginLeft: -3 },
  },
  mainCardContainer: {
    [theme.breakpoints.up("md")]: {
      width: 640,
    },
    [theme.breakpoints.only("sm")]: {
      width: 480,
    },
    [theme.breakpoints.only("xs")]: {
      width: 320,
      //marginLeft: -4,
    },
    boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
  },
  cardHeaderContainer: {
    height: 40,
    boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
  },
  customTypo: {
    textAlign: "left",
    zIndex: 10,
    fontWeight: "bold",
    paddingRight: "5px",
    [theme.breakpoints.up("sm")]: {
      fontSize: 22,
    },
    [theme.breakpoints.down("sm")]: {
      fontSize: 18,
    },
  },
  customTypo2: {
    fontSize: 48,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  customTypo3: {
    [theme.breakpoints.up("sm")]: { fontSize: 14 },
    [theme.breakpoints.down("sm")]: { fontSize: 12 },
  },
  customTypoGreen: {
    color: "#76BC21",
    textAlign: "left",
    zIndex: 10,
    fontWeight: "bold",
    [theme.breakpoints.up("sm")]: {
      fontSize: 22,
    },
    [theme.breakpoints.down("sm")]: {
      fontSize: 18,
    },
  },
  backButton: {
    backgroundColor: "#76bc21",
    color: "white",
    "&:hover": {
      backgroundColor: "#76bc21",
    },
    margin: 5,
  },
  customIcon: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1,
  },
  customCardTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -140,
  },
}));

const lsMaterialTheme = createTheme(
  // adaptV4Theme(
  {
    overrides: {
      MuiPickersStaticWrapper: {
        staticWrapperRoot: {
          outlineStyle: "ridge",
          outlineWidth: "thick",
          outlineColor: "#76bc21",
        },
      },
      MuiPickersToolbar: {
        toolbar: {
          backgroundColor: "#76BC21",
          display: "none",
        },
      },
      MuiPickersCalendarHeader: {
        switchHeader: {
          backgroundColor: "#fff",
        },
      },
      MuiPickersDay: {
        day: {
          color: "#76bc21",
          //borderRadius: 5,
          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
          "&:hover": {
            backgroundColor: "#fff",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
          },
          "& p": {
            cursor: "pointer",
          },
        },
        daySelected: {
          backgroundColor: "#76BC21",
          "&:hover": {
            backgroundColor: "#76BC21",
          },
        },
        dayDisabled: {
          boxShadow: "none",
        },
        current: {
          color: "#76BC21",
          fontWeight: 600,
        },
      },
      MuiPickersModal: {
        dialogAction: {
          color: "#76BC21",
        },
      },
      MuiTypography: {
        body2: {
          fontWeight: 600,
        },
      },
    },
  },
  // )
);

const daysOfTheWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
let displayName = "";
let serviceDescription = "";

function LocationSchedule({
  locations,
  availableDates,
  appts,
  LocationID,
  appointmentTypeID,
  unitType,
  device,
  vehicle,
  loadAvailableDates,
  saveAppointment,
  createAppointment,
  loadLocation,
  resetLocations,
  resetAvailableDates,
  resetAvailableHours,
  resetAppointments,
  installDevice,
}) {
  const classes = useStyles();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const { t, i18n } = useTranslation();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const [locale, setLocale] = useState(countryCode === "USA" ? enUS : enAU);
  const siteCountry = cookies.get("siteCountry");
  let instApptData = cookies.get("lifesaferInstallApt");
  const [value, setValue] = useState(null);

  if (
    appts === undefined &&
    (LocationID === undefined || appointmentTypeID === undefined)
  ) {
    return <Redirect to="/appointments" />;
  }
  const [appointmentLocation, setAppointmentLocation] = useState();
  const [serviceType, setServiceType] = useState();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState();
  const [showCalendar, setShowCalendar] = useState(true);
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));

  if (appts?.appt?.deviceType) {
    let aptType = appointmentTypes.getAppointmentType(
      appts?.appt?.appointmentTypeID,
    );
    unitType = aptType?.deviceType || appts?.appt?.deviceType;
  }

  // const locale = countryCode === "USA" ? enUS : enAU;
  useEffect(() => {
    if (locations !== undefined && locations.length > 0) {
      let filteredLocs = locations.filter((x) => x.locationID === LocationID);
      setAppointmentLocation(filteredLocs);
      if (filteredLocs && filteredLocs.length > 0) {
        displayName = filteredLocs[0].displayName;
      }
    }
  }, [locations]);

  useEffect(() => {
    if (LocationID !== undefined && locations[0].CurrentState === "Undefined") {
      loadLocation(LocationID).catch((error) => {
        console.log("Loading locations failed. " + error);
      });
    } else if (appts !== undefined && appts.appt !== undefined) {
      loadLocation(appts.appt.locationID).catch((error) => {
        console.log("Loading locations failed. " + error);
      });
      setAppointmentLocation(locations);
      LocationID = appts.appt.locationID;
      displayName = appts.appt.locationName;
      if (appts.appt.beginDT !== undefined) {
        setSelectedDate(appts.appt.beginDT);
        setShowCalendar(true);
      }
    }

    if (locations && locations.length > 0) {
      const filteredLocs = locations.filter((x) => x.locationID === LocationID);
      setAppointmentLocation(filteredLocs);
      if (filteredLocs && filteredLocs.length > 0) {
        displayName = filteredLocs[0].displayName;
      }
    }
    var aptType;
    if (appointmentTypeID > 0) {
      aptType = appointmentTypes.getAppointmentType(appointmentTypeID);
      serviceDescription = aptType?.DisplayName;
    } else if (
      appts !== undefined &&
      appts.appt !== undefined &&
      appts.appt.appointmentTypeID !== 0
    ) {
      appointmentTypeID = appts.appt.appointmentTypeID;
      aptType = appointmentTypes.getAppointmentType(
        appts.appt.appointmentTypeID,
      );
      serviceDescription = appts.appt.appointmentType;
    } else {
      appointmentTypeID = 2;
      aptType = appointmentTypes.getAppointmentType(2); //default calibration
      serviceDescription = aptType?.DisplayName;
      if (appts !== undefined && appts.appt !== undefined) {
        serviceDescription = appts.appt.appointmentType;
      }
    }

    setServiceType(aptType);
    // setSelectedMonth(new Date(Date.now() + 3600 * 1000  * (appointmentLocation?.sameDay ?  1  : 24)));
  }, []);

  useEffect(() => {
    if (appointmentLocation?.length > 0) {
      setSelectedMonth(new Date(Date.now() + 3600 * 1000 * 1));
    }
  }, [appointmentLocation]);

  useEffect(() => {
    if (i18n.language.startsWith("en")) {
      if (siteCountry === "Australia") {
        setLocale(enAU);
      } else {
        setLocale(enUS);
      }
    } else {
      setLocale(es);
    }
  }, [i18n.language]);

  useEffect(() => {
    if (selectedMonth !== undefined && serviceType !== undefined) {
      let formattedAptDate =
        selectedMonth.getFullYear() +
        "-" +
        (selectedMonth.getMonth() > 8
          ? selectedMonth.getMonth() + 1
          : "0" + (selectedMonth.getMonth() + 1)) +
        "-" +
        (selectedMonth.getDate() > 9
          ? selectedMonth.getDate()
          : "0" + selectedMonth.getDate());

      if (
        //LocationID === undefined &&
        appts !== undefined &&
        appts.appt !== undefined
      ) {
        LocationID = appts.appt.locationID;
        // comment for now
        // unitType = appts.appt.deviceType;
      }
      loadAvailableDates(
        user.clientID,
        LocationID,
        unitType,
        serviceType?.Name,
        formattedAptDate,
        appts?.appt?.vehicleID ||
          instApptData?.vehicleId ||
          device?.vehicleId ||
          installDevice?.vehicleId ||
          "",
        appointmentLocation[0]?.sameDay,
      ).catch((error) => {
        console.log("Loading dates failed! " + error);
      });
    }
  }, [selectedMonth]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    if (showCalendar === true) {
      setShowCalendar(false);
    } else {
      setShowCalendar(true);
    }
  };
  const handleBackToCalendar = () => {
    resetAvailableHours();
    setValue(null);
    setShowCalendar(true);
  };
  const handleSaveAppointment = (appointmentData) => {
    if (
      appointmentData.appointmentID === undefined ||
      appointmentData.appointmentID === 0
    ) {
      createAppointment(appointmentData)
        .then(() => {
          toast.success(t("appointments.apptSaveSuccess"));
        })
        .catch((error) => {
          toast.error(t("appointments.appointmentNotSaved"));
          console.log("Appointment save failed! " + error);
        });
      resetAppointments();
    } else {
      saveAppointment(appointmentData.appointmentID, appointmentData)
        .then(() => {
          toast.success(t("appointments.apptSaveSuccess"));
        })
        .catch((error) => {
          toast.error(t("appointments.appointmentNotSaved"));
          console.log("Appointment update failed! " + error);
        });
      resetAppointments();
      toast.success(t("appointments.apptUpdateSuccess"));
    }
    resetLocations();
    resetAvailableDates();
    resetAvailableHours();
    loadDocuments(user.clientID, user.userId, user.languageID);

    let lockOutAppt = false;
    if (appointmentData.appointmentTypeID === 3) {
      lockOutAppt = true;
    }
    history.push({
      pathname: "/appointments",
      lockOutProps: { lockOut: lockOutAppt },
    });
  };
  function IsDayNotAvailable(day) {
    var date = new Date(day);
    const formattedDate =
      (date.getMonth() > 8
        ? date.getMonth() + 1
        : "0" + (date.getMonth() + 1)) +
      "/" +
      (date.getDate() > 9 ? date.getDate() : "0" + date.getDate()) +
      "/" +
      date.getFullYear();
    if (availableDates[0].CurrentState === "Undefined") {
      alert("availableDays undefined");
      return false;
    } else {
      var found = { val: false };
      for (var i = 0; i < availableDates.length; i++) {
        if (
          availableDates[i].date &&
          availableDates[i].date != undefined &&
          availableDates[i].date.substr(0, 10) == formattedDate
        ) {
          found.val = true;
          break;
        }
      }
      return !found.val;
    }
  }

  if (
    appts === undefined &&
    (LocationID === undefined || appointmentTypeID === undefined)
  ) {
    return <Redirect to="/appointments" />;
  }

  return (
    <div className={classes.content}>
      {((appointmentLocation === undefined ||
        appointmentLocation.length === 0 ||
        appointmentLocation[0] === "Undefined") &&
        displayName === "") ||
      serviceType === undefined ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : (
        <div style={{ marginTop: 20, marginBottom: 20 }}>
          <Grid
            container
            direction="column"
            justifyContent="flex-start"
            alignItems="flex-start"
          >
            <Grid container direction="row">
              <Grid item>
                <Typography className={classes.customTypo}>
                  {t("appointments.selectedLocation")}:
                </Typography>
              </Grid>
              <Grid item>
                <Typography className={classes.customTypoGreen}>
                  {displayName}
                </Typography>
              </Grid>
            </Grid>
            <Grid container direction="row">
              <Grid item>
                <Typography className={classes.customTypo}>
                  {t("appointments.selectedService")}:
                </Typography>
              </Grid>
              <Grid item>
                <Typography className={classes.customTypoGreen}>
                  {i18n.language.startsWith("en")
                    ? serviceDescription === "Calibration"
                      ? "Monitoring"
                      : serviceDescription
                    : langConversionHelper.appointmentConversion(
                        serviceDescription === "Calibration"
                          ? "Monitoring"
                          : serviceDescription,
                        i18n.language,
                      )}
                </Typography>
              </Grid>
            </Grid>
            {appts !== undefined && appts.appt !== undefined ? (
              <Grid container direction="row">
                <Grid item>
                  <Typography className={classes.customTypo}>
                    {t("appointments.originalAppt")}:{" "}
                  </Typography>
                </Grid>
                <Grid item>
                  <Typography className={classes.customTypoGreen}>
                    {i18n.language.startsWith("en") === false
                      ? langConversionHelper.monthAbbrevConversion(
                          appts.appt.appointmentDate.slice(0, 3),
                          i18n.language,
                        ) + appts.appt.appointmentDate.slice(3, 6)
                      : appts.appt.appointmentDate}
                    {t("appointments.aptSchedPart4") +
                      appts.appt.appointmentTime}
                  </Typography>
                </Grid>
              </Grid>
            ) : null}
          </Grid>
        </div>
      )}
      {availableDates[0].CurrentState === "Undefined" ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ paddingTop: 50, width: 320 }}
        >
          <RingLoader />
        </Grid>
      ) : availableDates[0].CurrentState === "None" ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 30, width: 320 }}
        >
          <InsertInvitationIcon className={classes.customIcon} />
          <Typography className={classes.customCardTypo}>
            {t("appointments.noAppointmentsAvail")}
          </Typography>
        </Grid>
      ) : availableDates[0].CurrentState !== "Undefined" &&
        (showCalendar === undefined || showCalendar === true) ? (
        <Grid
          container
          direction="row"
          className={classes.calendarContainer}
          justifyContent={isXtraSmall ? "center" : "flex-start"}
        >
          <Grid
            sx={{
              outlineWidth: "thick",
              outlineStyle: "ridge",
              outlineColor: "#76BC21",
            }}
          >
            <Grid item sm={2}>
              <StyledEngineProvider injectFirst>
                <ThemeProvider theme={lsMaterialTheme}>
                  <LocalizationProvider
                    dateAdapter={AdapterDateFns}
                    adapterLocale={locale}
                  >
                    <StaticDatePicker
                      displayStaticWrapperAs="desktop"
                      // openTo="day"
                      disablePast
                      // openTo="year"
                      value={value}
                      onChange={(newValue) => {
                        setValue(newValue);
                        handleDateChange(newValue);
                      }}
                      // onAccept={(newValue) => {
                      //   handleDateChange(newValue);
                      // }}

                      // maxDate={
                      //   device !== undefined
                      //     ? new Date(device?.lockoutDate)
                      //     : undefined
                      // }

                      shouldDisableDate={(date) => {
                        return IsDayNotAvailable(date);
                      }}
                      maxDate={
                        device !== undefined && device?.unitType !== "PAM"
                          ? new Date(device?.lockoutDate)
                          : undefined
                      }
                      renderDay={renderCustomDay}
                      renderInput={(params) => (
                        <TextField size="small" {...params} />
                      )}
                    />
                  </LocalizationProvider>
                </ThemeProvider>
              </StyledEngineProvider>
            </Grid>
          </Grid>
        </Grid>
      ) : showCalendar === false ? (
        <div style={{ marginTop: 20, marginBottom: 20 }}>
          <Grid
            container
            direction="row"
            justifyContent={isXtraSmall ? "center" : "flex-start"}
          >
            <Grid item className={classes.mainCardContainer}>
              <Grid
                container
                direction="row"
                className={classes.cardHeaderContainer}
                alignItems="center"
              >
                <Grid item xs={6} style={{ paddingLeft: 20 }}>
                  <Typography className={classes.customTypo}>
                    {t("appointments.date")}
                  </Typography>
                </Grid>
                <Grid item xs={6} style={{ paddingLeft: 20 }}>
                  <Typography className={classes.customTypo}>
                    {t("appointments.time")}
                  </Typography>
                </Grid>
              </Grid>
              <Grid
                container
                direction="row"
                className={classes.mainCardContainer}
                justifyContent={isXtraSmall ? "center" : "flex-start"}
              >
                <Grid item xs={6} style={{ borderRight: "1px solid #1c355e" }}>
                  <Grid container direction="row" style={{ paddingTop: 20 }}>
                    <Grid
                      item
                      xs={5}
                      style={{ textAlign: "right", paddingRight: 8 }}
                    >
                      <Typography className={classes.customTypo2}>
                        {selectedDate.getDate()}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      xs={7}
                      style={{ textAlign: "left", paddingTop: 13 }}
                    >
                      <Typography style={{ fontWeight: 600, fontSize: 18 }}>
                        {i18n.language.startsWith("en") === false
                          ? langConversionHelper.dayConversion(
                              daysOfTheWeek[selectedDate.getDay()],
                              i18n.language,
                            )
                          : daysOfTheWeek[selectedDate.getDay()]}
                      </Typography>
                      <Typography className={classes.customTypo3}>
                        {i18n.language.startsWith("en") === false
                          ? langConversionHelper.monthConversion(
                              months[selectedDate.getMonth()],
                              i18n.language,
                            )
                          : months[selectedDate.getMonth()]}
                        {", " + selectedDate.getFullYear()}
                      </Typography>
                    </Grid>
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    justifyContent="center"
                    alignItems="center"
                    style={{ height: 258 }}
                  >
                    <Grid item>
                      <Button
                        aria-label="return"
                        variant="contained"
                        className={classes.backButton}
                        size="medium"
                        startIcon={<ArrowBackRoundedIcon />}
                        onClick={() => handleBackToCalendar()}
                      >
                        {t("appointments.backToCalendar")}
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={6} style={{ paddingTop: 20 }}>
                  <Grid
                    container
                    direction="column"
                    style={{
                      height: 300,
                      overflowX: "hidden",
                      overflowY: "scroll",
                    }}
                  >
                    <AvailableHoursGrid
                      appts={appts}
                      LocationID={LocationID}
                      appointmentTypeID={appointmentTypeID}
                      selectedDate={selectedDate}
                      deviceType={unitType}
                      device={device}
                      vehicle={vehicle}
                      saveAppointment={handleSaveAppointment}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </div>
      ) : (
        <div></div>
      )}
    </div>
  );
}

LocationSchedule.propTypes = {
  appts: PropTypes.object,
  LocationID: PropTypes.number,
  appointmentTypeID: PropTypes.number.isRequired,
  unitType: PropTypes.string,
  device: PropTypes.object,
  vehicle: PropTypes.arrayOf(PropTypes.object),
  locations: PropTypes.array,
  availableDates: PropTypes.array,
  loadAppointments: PropTypes.func.isRequired,
  loadAvailableDates: PropTypes.func.isRequired,
  saveAppointment: PropTypes.func.isRequired,
  createAppointment: PropTypes.func.isRequired,
  loadLocation: PropTypes.func.isRequired,
  // loadVehicle: PropTypes.func.isRequired,
  resetLocations: PropTypes.func.isRequired,
  resetAvailableDates: PropTypes.func.isRequired,
  resetAvailableHours: PropTypes.func.isRequired,
  resetAppointments: PropTypes.func.isRequired,
  loadDocuments: PropTypes.func.isRequired,
  installDevice: PropTypes.object,
};

function mapStateToProps(state) {
  return {
    locations: state.locations,
    availableDates: state.availableDates,
    vehicle: state.vehicle,
  };
}

const mapDispatchToProps = {
  loadAppointments,
  loadAvailableDates,
  saveAppointment,
  createAppointment,
  loadLocation,
  resetLocations,
  resetAvailableDates,
  resetAvailableHours,
  resetAppointments,
  loadDocuments,
};

export default connect(mapStateToProps, mapDispatchToProps)(LocationSchedule);
