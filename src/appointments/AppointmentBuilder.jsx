import React, {useState} from "react";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import isWithinInterval from "date-fns/isWithinInterval";
import { useTranslation } from "react-i18next";
import { langConversionHelper,history } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";

import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import { subHours } from "date-fns";
import { ConfirmationDialog } from "@/_components";

const BlueTextTypography = withStyles({
  root: {
    color: "#00798c",
    fontWeight: 600,
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  paper: {
    padding: theme.spacing(2),
    textAlign: "left",
    minHeight: 320,
    width: 320,
  },
  cardContainer: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(2),
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(2),
    },
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
  apptIcon: {
    color: "#1c355e",
    height: 28,
    width: 28,
    opacity: 0.8,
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
  labelTypoAlt: {
    fontSize: 14,
  },
}));

function StringLength(str) {
  if (!str) {
    return 0;
  }
  return str.length;
}

const AppointmentBuilder = ({
  appointments,
  within24BtnClick,
  undefinedApptBtnClick,
}) => {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const [vehicleSwapOpen, setVehicleSwapOpen] = useState(false);

  const handleRedirectToHelp = () => {
      history.push("/help");
    };
  return (
    <>
      {appointments.map((appt, index) => {
        let month = "";
        let date = "";
        let next24Flag = false;
        if (appt.appointmentDate !== undefined) {
          month = appt.appointmentDate.substr(
            0,
            appt.appointmentDate.indexOf(" ")
          );
          if (i18n.language !== "en")
            month = langConversionHelper.monthAbbrevConversion(
              month,
              i18n.language
            );
          date = appt.appointmentDate.substr(
            appt.appointmentDate.indexOf(" ") + 1
          );
          // See if appointment falls within the next 24 hours
          let curApptDate = new Date(appt.beginDT);
          //34643 - Switch to 4 hours from 24
          //let curApptDateMinus1 = subDays(curApptDate, 1);
          let curApptDateMinus1 = subHours(curApptDate, 4);
          let curDate = new Date();
          next24Flag = isWithinInterval(curDate, {
            start: curApptDateMinus1,
            end: curApptDate,
          });
          if (next24Flag === false) {
            if (curApptDate < curDate) next24Flag = true;
          }
        }
        return (
          <Grid item key={index} className={classes.cardContainer}>
            <Paper className={classes.paper} elevation={2}>
              <Grid container direction="column" style={{ marginBottom: 10 }}>
                {appt.deviceType === "IID" ? (
                  <Grid container direction="row">
                    <Grid item xs={10}>
                      <Typography className={classes.cardHeader}>
                        {i18n.language.startsWith("en")
                          ? appt.appointmentType === "Calibration"
                            ? "Monitoring"
                            : appt.appointmentType === "Reinstatement"
                            ? "Installation"
                            : appt.appointmentType === "Service"
                            ? ""
                            : appt.appointmentType
                          : langConversionHelper.appointmentConversion(
                              appt.appointmentType === "Calibration"
                                ? "Monitoring"
                                : appt.appointmentType === "Reinstatement"
                                ? "Installation"
                                : appt.appointmentType === "Service"
                                ? ""
                                : appt.appointmentType,
                              i18n.language
                            )}{" "}
                        {t("appointments.appointment")}
                      </Typography>
                    </Grid>
                    <Grid item xs={2}>
                      <Grid container direction="column" alignItems="flex-end">
                        <Grid item>
                          <DirectionsCarIcon className={classes.apptIcon} />
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                ) : (
                  <Grid item>
                    <Typography className={classes.cardHeader}>
                      {i18n.language.startsWith("en")
                        ? appt.appointmentType === "Calibration"
                          ? "Monitoring"
                          : appt.appointmentType === "Reinstatement"
                          ? "Installation"
                          : appt.appointmentType === "Service"
                          ? ""
                          : appt.appointmentType
                        : langConversionHelper.appointmentConversion(
                            appt.appointmentType === "Calibration"
                              ? "Monitoring"
                              : appt.appointmentType === "Reinstatement"
                              ? "Installation"
                              : appt.appointmentType === "Service"
                              ? ""
                              : appt.appointmentType,
                            i18n.language
                          )}{" "}
                      {t("appointments.appointment")}
                    </Typography>
                  </Grid>
                )}
              </Grid>
              <Grid container direction="row" justifyContent="flex-start">
                <Grid item xs={4} style={{ textAlign: "center" }}>
                  <InsertInvitationIcon className={classes.customIcon} />
                  <Typography className={classes.customTypo}>
                    {month}
                  </Typography>
                  <Typography className={classes.customTypo2}>
                    {date}
                  </Typography>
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
                  <Typography className={classes.labelTypo}>
                    {appt.locationName === undefined
                      ? appt.locationName
                      : appt.locationName.split("(")[0]}
                  </Typography>
                  {(appt.deviceType === "IID" || appt.deviceType === "ISA") ? (
                    <Typography className={classes.labelTypoAlt}>
                      {appt.vehYear} {appt.make} {appt.model}
                    </Typography>
                  ) : (
                    <Typography className={classes.labelTypoAlt}>
                      {t("appointments.PAMButtonLabel")}
                    </Typography>
                  )}
                </Grid>
              </Grid>
              <Grid container direction="column">
                <Grid
                  item
                  style={{
                    marginTop: 16,
                    marginLeft: 16,
                    textAlign: "left",
                  }}
                >
                  <Typography>{t("home.serviceLocation")} </Typography>
                </Grid>
                {appt.address1 === "Mobile Location" ? (
                  <Grid
                    item
                    xs={12}
                    style={{ marginLeft: 16, textAlign: "left", marginTop: 4 }}
                  >
                    <BlueTextTypography>
                      {t("home.mobileLocation")}
                    </BlueTextTypography>
                    <BlueTextTypography>
                      {t("home.weComeToYou")}
                    </BlueTextTypography>
                  </Grid>
                ) : (
                  <Grid
                    item
                    style={{
                      marginTop: 4,
                      marginLeft: 16,
                      textAlign: "left",
                    }}
                  >
                    {StringLength(appt.address1) + StringLength(appt.address2) >
                    25 ? (
                      <BlueTextTypography style={{ fontSize: 14 }}>
                        {appt.address1} {appt.address2}
                      </BlueTextTypography>
                    ) : (
                      <BlueTextTypography>
                        {appt.address1} {appt.address2}
                      </BlueTextTypography>
                    )}

                    <BlueTextTypography>
                      {appt.city}, {appt.state} {appt.zip}
                    </BlueTextTypography>
                  </Grid>
                )}
              </Grid>
              {appt.isFranchise === true ? null : (
                <Grid
                  container
                  direction="row"
                  justifyContent="space-evenly"
                  style={{ marginTop: 20 }}
                >
                  <Grid item>
                    {next24Flag === true ? (
                      <Button
                        size="medium"
                        variant="contained"
                        color="primary"
                        style={{ width: 120, height: 40 }}
                        onClick={within24BtnClick}
                      >
                        {t("appointments.reschedule")}
                      </Button>
                    ) : appt.appointmentType === "Service" ||
                      appt.appointmentType === "Deinstall" ||
                      appt.appointmentType === "Device Return" ||
                      appt.appointmentType === "Lock Out" ? (
                      <Button
                        size="medium"
                        variant="contained"
                        color="primary"
                        style={{ width: 120, height: 40 }}
                        onClick={undefinedApptBtnClick}
                      >
                        {t("appointments.reschedule")}
                      </Button>
                    ) : appt.appointmentType === "Vehicle Swap" || appt.appointmentType === "Vehicle Switch" || appt.serviceID === 28 ? (
                      <Button
                        size="medium"
                        variant="contained"
                        color="primary"
                        style={{ width: 120, height: 40 }}
                        onClick={() => setVehicleSwapOpen(true)}
                      >
                        {t("appointments.reschedule")}
                      </Button>
                    ) : (
                      <Button
                        component={RouterLink}
                        to={{
                          pathname: "schedule",
                          apptProps: { appt },
                          cleanProps: { dirty: false },
                        }}
                        size="medium"
                        variant="contained"
                        color="primary"
                        style={{ width: 120, height: 40 }}
                      >
                        {t("appointments.reschedule")}
                      </Button>
                    )}
                  </Grid>
                  <Grid item>
                    {next24Flag === true ? (
                      <Button
                        size="medium"
                        variant="contained"
                        color="secondary"
                        style={{ width: 120, height: 40 }}
                        onClick={within24BtnClick}
                      >
                        {t("appointments.cancel")}
                      </Button>
                    ) : appt.appointmentType === "Service" ||
                      appt.appointmentType === "Deinstall" ||
                      appt.appointmentType === "Device Return" ? (
                      <Button
                        size="medium"
                        variant="contained"
                        color="secondary"
                        style={{ width: 120, height: 40 }}
                        onClick={undefinedApptBtnClick}
                      >
                        {t("appointments.cancel")}
                      </Button>
                    ) : (
                      <Button
                        component={RouterLink}
                        to={{ pathname: "cancel", apptProps: { appt } }}
                        size="medium"
                        variant="contained"
                        color="secondary"
                        style={{ width: 120, height: 40 }}
                      >
                        {t("appointments.cancel")}
                      </Button>
                    )}
                  </Grid>
                </Grid>
              )}
            </Paper>
          </Grid>
        );
      })}
      <Grid>
        <ConfirmationDialog
          title={t("help.contactUs") + " - " + t("appointments.vehicleSwap")}
          confirmBtnLabel={"OK"}
          cancelBtnLabel={t("appointments.cancel")}
          open={vehicleSwapOpen}
          setOpen={setVehicleSwapOpen}
          onConfirm={handleRedirectToHelp}
          onCancel={() => setVehicleSwapOpen(false)}
        >
          {t("appointments.vehicleSwapMessage")}
        </ConfirmationDialog>
      </Grid>
    </>
  );
};

AppointmentBuilder.propTypes = {
  appointments: PropTypes.array.isRequired,
  within24BtnClick: PropTypes.func,
  updateInstallAppt: PropTypes.func,
  undefinedApptBtnClick: PropTypes.func,
};

export default AppointmentBuilder;
