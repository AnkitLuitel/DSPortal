import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import moment from "moment-timezone";
import { useTranslation } from "react-i18next";

import {
  loadAvailableHours,
  loadLocation,
} from "../_redux/actions/appointmentActions";
import { loadDocuments } from "../_redux/actions/documentActions";
import { ConfirmationDialog, SaveLoader, TimeLoader } from "@/_components";
import { appointmentTypes, utilities, langConversionHelper } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

const useStyles = makeStyles(() => ({
  gridrow: {
    borderTop: 1,
    padding: 5,
  },
}));

function formatDate(date) {
  var d = new Date(date),
    month = "" + (d.getMonth() + 1),
    day = "" + d.getDate(),
    year = d.getFullYear();

  if (month.length < 2) month = "0" + month;
  if (day.length < 2) day = "0" + day;

  return [year, month, day].join("-");
}

function formatConfirmationDate(stringDate, countryCode) {
  if (countryCode === "AU") {
    let parts = stringDate.split("/");
    return `${parts[1]}/${parts[0]}/${parts[2]}`;
  }
  return stringDate;
}

let displayName = "";
let address1 = "";
let address2 = "";
let city = "";
let state = "";
let zip = "";

function AvailableHoursGrid({
  locations,
  availableHours,
  availableServices,
  appts,
  LocationID,
  appointmentTypeID,
  selectedDate,
  deviceType,
  device,
  vehicle,
  saveAppointment,
  loadAvailableHours,
  loadLocation,
  loadDocuments,
}) {
  const classes = useStyles();
  const cookies = new Cookies();
  const { t, i18n } = useTranslation();
  const user = cookies.get("lifesaferUser");
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const [selectedHour, setSelectedHour] = useState();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState();
  const [submitting, setSubmitting] = useState(false);
  const [selectedBay, setSelectedBay] = useState(0);
  //const [selectedLocationID, setSelectedLocationID] = useState(0);

  useEffect(() => {
    let formattedDate = formatDate(selectedDate);
    if (appointmentTypeID === 0) {
      appointmentTypeID = 2;
    }
    if (appts !== undefined && appts.appt !== undefined) {
      LocationID = appts.appt.locationID;
      displayName = appts.appt.locationName;
      address1 = appts.appt.address1;
      address2 = appts.appt.address2;
      city = appts.appt.city;
      state = appts.appt.state;
      zip = appts.appt.zip;
      appointmentTypeID = appts.appt.appointmentTypeID;
      deviceType = appts.appt.deviceType;
      //formattedDate = formatDate(appts.appt.beginDT);
      //setSelectedLocationID(LocationID);
    }
    let aptType = appointmentTypes.getAppointmentType(appointmentTypeID);

    loadAvailableHours(
      user.clientID,
      LocationID,
      deviceType,
      aptType.Name,
      formattedDate
    ).catch((error) => {
      console.log("Loading available hours failed! " + error);
    });
  }, []);

  const handleClick = (h, b) => {
    setSelectedHour(h);
    setSelectedBay(b);
    handleNotifyMessage(h);
  };
  function handleNotifyMessage(hour) {
    if (
      locations &&
      locations.length > 0 &&
      locations[0].CurrentState !== "Undefined" &&
      LocationID !== undefined
    ) {
      let locationInfo = locations.filter((x) => x.locationID === LocationID);
      displayName = locationInfo[0].displayName;
      address1 = locationInfo[0].address1;
      address2 = locationInfo[0].address2;
      city = locationInfo[0].city;
      state = locationInfo[0].state;
      zip = locationInfo[0].zip;
    } else if (appts !== undefined && appts.appt !== undefined) {
      LocationID = appts.appt.locationID;
      displayName = appts.appt.locationName;
      address1 = appts.appt.address1;
      address2 = appts.appt.address2;
      city = appts.appt.city;
      state = appts.appt.state;
      zip = appts.appt.zip;
    } else {
      loadLocation(LocationID).catch((error) => {
        console.log("Loading locations failed. " + error);
      });
    }
    //setSelectedLocationID(LocationID);

    if (appointmentTypeID === 0) {
      appointmentTypeID = 2;
    }
    let aptType = appointmentTypes.getAppointmentType(appointmentTypeID);
    let aptSched =
      appts !== undefined && appts.appt !== undefined
        ? t("appointments.aptSchedPart2")
        : t("appointments.aptSchedPart2Alt");
    let aptTypeDisplay =
      i18n.language === "en"
        ? aptType.DisplayName
        : langConversionHelper.appointmentConversion(
            aptType.DisplayName,
            i18n.language
          );
    let message =
      t("appointments.aptSchedPart1") +
      aptSched +
      t("appointments.aptSchedPart3") +
      formatConfirmationDate(selectedDate.toLocaleDateString(), countryCode) +
      t("appointments.aptSchedPart4") +
      hour +
      t("appointments.aptSchedPart5") +
      aptTypeDisplay +
      t("appointments.aptSchedPart6") +
      t("appointments.aptSchedPart7") +
      displayName;

    setNotifyMessage(message);
  }

  const handleSaveAppointment = async () => {
    setSubmitting(true);
    //Common Variables for by Schedule & Reschedule
    if (appointmentTypeID === 0) appointmentTypeID = 2;
    let aptType = appointmentTypes.getAppointmentType(appointmentTypeID);
    let serviceInfo = availableServices.filter(
      (x) => x.appointmentTypeID === appointmentTypeID
    );

    let dateString =
      moment(new Date(selectedDate)).format("YYYY-MM-DD") +
      " " +
      utilities.convertTo24H(selectedHour);

    let aptDateTimeUTC = dateString; //not utc time. We just keep the time as it is. No conversion when saving the apt to the DB.

    let apptDTFormatted =
      utilities.getMonthName(selectedDate) + " " + selectedDate.getDate();

    // Determine if it is a reschedule.
    // If so take all the info from appts.appt & update the select appt date/time/bay info
    // Else we buid the "new appointment" object from the pieces we have gathered
    if (appts !== undefined && appts.appt !== undefined) {
      let currentData = {
        appointmentDate: apptDTFormatted,
        appointmentTime: selectedHour,
        appointmentType: aptType.Name,
        appointmentTypeID: appointmentTypeID,
        bayID: selectedBay,
        beginDT: aptDateTimeUTC,
      };
      let appointmentData = {
        ...appts.appt,
        ...currentData,
      };

      saveAppointment(appointmentData);
    } else {
      let locationInfo = locations.filter((x) => x.locationID === LocationID);
      displayName = locationInfo[0].displayName;
      address1 = locationInfo[0].address1;
      address2 = locationInfo[0].address2;
      city = locationInfo[0].city;
      state = locationInfo[0].state;
      zip = locationInfo[0].zip;

      let appointmentData = {
        appointmentID: 0,
        vehicleID: device.vehicleId,
        clientID: user.clientID,
        beginDT: aptDateTimeUTC,
        appointmentDate: apptDTFormatted,
        appointmentTime: selectedHour,
        serviceID: serviceInfo[0].serviceID,
        appointmentStatusID: 1,
        appointmentTypeID: appointmentTypeID,
        appointmentType: aptType.Name,
        locationID: LocationID,
        bayID: selectedBay,
        locationName: displayName,
        address1: address1,
        address2: address2,
        city: city,
        state: state,
        zip: zip,
        deviceType: deviceType,
        vehYear: 0,
        make: "",
        model: "",
      };
      if (device.vehicleId !== undefined && device.vehicleId > 0) {
        let vehicleInfo = vehicle.filter(
          (x) => x.vehicleId === device.vehicleId
        );
        if (vehicleInfo !== "Undefined" && vehicleInfo[0] !== undefined) {
          appointmentData.vehYear = vehicleInfo[0].vehYear;
          appointmentData.make = vehicleInfo[0].make;
          appointmentData.model = vehicleInfo[0].model;
        }
      }
      saveAppointment(appointmentData);
    }
    //refresh the documents, in case some have been setting as "not active"
    loadDocuments(user.clientID, user.userId, user.languageID);

    setSubmitting(false);
  };
  const handleCancelConfirm = () => {
    setSelectedHour(undefined);
  };

  return (
    <>
      {availableHours[0].CurrentState === "Undefined" ? (
        <Grid
          container
          direction="column"
          justifyContent="center"
          alignItems="center"
          style={{ marginTop: 45 }}
        >
          <TimeLoader />
        </Grid>
      ) : availableHours[0].CurrentState === "None" ? (
        <Grid
          container
          direction="column"
          justifyContent="center"
          alignItems="center"
          style={{ marginTop: 5 }}
        >
          <Typography style={{ textAlign: "center" }}>
            {t("appointments.noAvailableTimes")}
          </Typography>
        </Grid>
      ) : (
        <>
          <Grid
            container
            direction="column"
            justifyContent="center"
            alignItems="center"
            style={{ marginTop: 5 }}
          >
            {submitting === false ? (
              <Grid item>
                {availableHours.map((availableHour, i) => {
                  return (
                    <Grid item className={classes.gridrow} key={i}>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => {
                          handleClick(availableHour.hour, availableHour.bayID);
                          setConfirmOpen(true);
                        }}
                        style={{ width: 100 }}
                        disabled={submitting}
                      >
                        {availableHour.hour}
                      </Button>
                    </Grid>
                  );
                })}
                <Grid item style={{ padding: 5 }}>
                  <ConfirmationDialog
                    title={t("payments.confirmation")}
                    open={confirmOpen}
                    setOpen={setConfirmOpen}
                    onConfirm={() => handleSaveAppointment()}
                    onCancel={() => handleCancelConfirm()}
                  >
                    {notifyMessage}
                  </ConfirmationDialog>
                </Grid>
              </Grid>
            ) : (
              <Grid item style={{ padding: 5 }}>
                <SaveLoader />
              </Grid>
            )}
          </Grid>
        </>
      )}
    </>
  );
}

AvailableHoursGrid.propTypes = {
  appts: PropTypes.object,
  LocationID: PropTypes.number,
  appointmentTypeID: PropTypes.number.isRequired,
  selectedDate: PropTypes.instanceOf(Date),
  deviceType: PropTypes.string,
  device: PropTypes.object,
  vehicle: PropTypes.arrayOf(PropTypes.object),
  saveAppointment: PropTypes.func.isRequired,
  locations: PropTypes.array,
  availableHours: PropTypes.array,
  loadAvailableHours: PropTypes.func,
  loadLocation: PropTypes.func,
  availableServices: PropTypes.array,
  loadDocuments: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    locations: state.locations,
    availableHours: state.availableHours,
    availableServices: state.availableServices,
  };
}

const mapDispatchToProps = {
  loadAvailableHours,
  loadLocation,
  loadDocuments,
};

export default connect(mapStateToProps, mapDispatchToProps)(AvailableHoursGrid);
