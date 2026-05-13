import React from "react";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import { loadDevices } from "../_redux/actions/deviceActions";
import { loadVehicle } from "../_redux/actions/vehicleActions";
import { PageLoader } from "@/_components";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import { green } from "@mui/material/colors";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Radio from "@mui/material/Radio";
import Paper from "@mui/material/Paper";
import useMediaQuery from "@mui/material/useMediaQuery";

import CloseIcon from "@mui/icons-material/Close";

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

const GreenRadio = withStyles({
  root: {
    color: green[400],
    "&$checked": {
      color: green[600],
    },
  },
  checked: {},
})((props) => <Radio color="default" {...props} />);

const useStyles = makeStyles((theme) => ({
  root: { flexGrow: 1 },
  paper: {
    textAlign: "center",
    width: 280,
    height: 40,
    "&:hover": {
      elevation: 2,
    },
  },
  headerContainer: {
    paddingTop: theme.spacing(3),
    [theme.breakpoints.down("md")]: { paddingRight: 10, paddingLeft: 10 },
  },
  itemContainer: { paddingTop: theme.spacing(3) },
  deviceItems: { padding: "6px 0" },
  titleTypo: {
    fontWeight: 600,
    [theme.breakpoints.up("sm")]: { fontSize: 24 },
    [theme.breakpoints.down("sm")]: { fontSize: 20 },
  },
  deviceTypo: {
    fontSize: ".97em",
    display: "inline-block",
    width: "230px",
    height: "1.4em",
    overflow: "hidden",
    textAlign: "left",
  },
  buttonPad: {
    [theme.breakpoints.up("sm")]: { paddingLeft: 85 },
  },
}));

function DeviceSelect({
  devices,
  vehicle,
  selectedDevice,
  setSelectedDevice,
  setSelectedVehicle,
  setShowDeviceSelect,
  setActiveStep,
}) {
  const classes = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const handleRadioChange = (event) => {
    let device = devices.filter(
      (x) => x.unitId.toString() === event.target.value
    );
    setSelectedDevice(device[0]);

    if (device[0].vehicleId !== "Undefined" && device[0].vehicleId > 0) {
      let selectVehicle = vehicle.filter((x) => x.id === device[0].vehicleId);
      if (selectVehicle[0] !== "Undefined") {
        setSelectedVehicle(selectVehicle[0]);
      } else {
        setSelectedVehicle(undefined);
      }
    } else {
      setSelectedVehicle(undefined);
    }
  };

  return (
    <>
      {devices === undefined ? (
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
          <Grid container direction="row" className={classes.headerContainer}>
            <Grid item xs={10} sm={8}>
              <Grid container direction="row" justifyContent="flex-start">
                <Typography className={classes.titleTypo}>
                  {t("appointments.vehicleSelect")}:
                </Typography>
              </Grid>
            </Grid>
            <Grid item xs={2} sm={4}>
              <Grid container direction="row" justifyContent="flex-end">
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
            </Grid>
            <Grid item xs={12} className={classes.itemContainer}>
              {devices.map(({ unitId, unitName, vehicleId }, i) => {
                let VehYear = "";
                let Make = "";
                let Model = "";
                let curVehicle = vehicle.filter(
                  (x) => x.vehicleId === vehicleId
                );
                if (curVehicle[0] !== undefined) {
                  VehYear = curVehicle[0].vehYear;
                  Make = curVehicle[0].make;
                  Model = curVehicle[0].model;
                }
                let displayText = `${unitName} ${VehYear} ${Make} ${Model}`;
                return (
                  <Grid
                    container
                    direction="row"
                    justifyContent={isXtraSmall ? "center" : "flex-start"}
                    key={i}
                    className={classes.deviceItems}
                  >
                    <Paper className={classes.paper} elevation={2}>
                      <Grid container alignItems="center" item direction="row">
                        <GreenRadio
                          checked={
                            selectedDevice.unitId.toString() ===
                            unitId.toString()
                          }
                          onChange={handleRadioChange}
                          value={unitId.toString()}
                          inputProps={{ "aria-label": unitId }}
                        />
                        <Typography
                          className={classes.deviceTypo}
                          title={displayText}
                        >
                          {displayText.length < 26
                            ? displayText
                            : displayText.slice(0, 26) + "..."}
                        </Typography>
                      </Grid>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
            <Grid item xs={12} className={classes.itemContainer}>
              <Grid
                container
                direction="row"
                justifyContent={isXtraSmall ? "center" : "flex-start"}
                className={classes.buttonPad}
              >
                <Button
                  component={RouterLink}
                  to="schedule"
                  size="medium"
                  variant="contained"
                  color="primary"
                  style={{ width: 100, height: 40 }}
                  onClick={() => {
                    setShowDeviceSelect(false);
                    setActiveStep(1);
                  }}
                >
                  {t("payments.submitButton")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}

DeviceSelect.propTypes = {
  devices: PropTypes.array,
  vehicle: PropTypes.array,
  selectedDevice: PropTypes.object,
  setSelectedDevice: PropTypes.func.isRequired,
  setSelectedVehicle: PropTypes.func.isRequired,
  setShowDeviceSelect: PropTypes.func.isRequired,
  setActiveStep: PropTypes.func.isRequired,
  loadDevices: PropTypes.func.isRequired,
  loadVehicle: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    devices: state.devices,
    vehicle: state.vehicle,
  };
}

const mapDispatchToProps = {
  loadDevices,
  loadVehicle,
};

export default connect(mapStateToProps, mapDispatchToProps)(DeviceSelect);
