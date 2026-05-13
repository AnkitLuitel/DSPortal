import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import FormRows from "./FormRows";
import Carousel from "react-material-ui-carousel";
import { loadStates } from "../_redux/actions/dataListActions";
import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { stateFunctions } from "../_helpers/US-States";
import { LifeSafer } from "../_helpers/BrandConstants";
import Cookies from "universal-cookie";
import { connect } from "react-redux";

import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.only("sm")]: { padding: theme.spacing(2) },
    [theme.breakpoints.down("sm")]: { paddingTop: theme.spacing(2) },
  },
  paper: {
    minWidth: 650,
    maxWidth: 860,
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
    [theme.breakpoints.down("md")]: { maxWidth: "100%", minWidth: "100%" },
  },
  flexWidth: {
    width: "auto",
    [theme.breakpoints.down("md")]: { width: "100%" },
  },
  wrapperOverride: {
    overflow: "visible",
  },
}));

function VehicleInformation({
  vehicle,
  editMode,
  carouselIndex,
  onVehicleChange,
  states,
  loadStates,
}) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [multiVehicles, setMultiVehicles] = useState(false);
  const cookies = new Cookies();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  if (states === undefined || states[0].CurrentState === "Undefined") {
    let countryId = countryCode === "USA" ? 1 : 4;
    const entryType = cookies.get("lsEnrollmentEntryType");
    const isTest = entryType === "Test";
    loadStates({
      PortalId: 2,
      CountryId: countryId,
      BrandIdentifier: LifeSafer,
      IncludeTest: isTest,
    });
  }
  useEffect(() => {
    if (vehicle.length > 1) setMultiVehicles(true);
  }, []);

  const handleEditClick = (item) => {
    let info = { Page: "Vehicle", Item: item };
    editMode(info);
  };

  return (
    <div className={classes.root}>
      <Grid container direction="row" justifyContent="center">
        <Grid item className={classes.flexWidth}>
          <Paper className={classes.paper} elevation={2}>
            <Carousel
              sx={{ padding: 1, margin: 1 }}
              height={300}
              autoPlay={false}
              onChange={(active) => onVehicleChange(active)}
              index={carouselIndex}
              animation="fade"
              duration={0}
              swipe={true}
              classes={{ root: classes.wrapperOverride }}
              navButtonsAlwaysInvisible={true}
              indicators={multiVehicles}
              IndicatorIcon={<DirectionsCarIcon />}
              indicatorIconButtonProps={{
                style: {
                  padding: "10px",
                  color: "#1c355e",
                },
              }}
              activeIndicatorIconButtonProps={{
                style: {
                  background: "#76bc21",
                  color: "#fff",
                },
              }}
            >
              {vehicle.map((singleVehicle, i) => {
                let vehicleItems = [
                  {
                    label: t("profile.VIN"),
                    info: singleVehicle.vin,
                    info2: "",
                    editable: false,
                  },
                  {
                    label: t("profile.vehicle"),
                    info:
                      singleVehicle.vehYear +
                      (singleVehicle.color === null ||
                      singleVehicle.color === ""
                        ? ""
                        : " " + singleVehicle.color),
                    info2: singleVehicle.make + " " + singleVehicle.model,
                    editable: false,
                  },
                  {
                    label: t("profile.licensePlate"),
                    info:
                      singleVehicle.issuingState === null ||
                      singleVehicle.issuingState === ""
                        ? ""
                        : stateFunctions.getStateNameFromShortName(
                            singleVehicle.issuingState,
                            states,
                          ),
                    info2: singleVehicle.licensePlate,
                    editable: true,
                  },
                  {
                    label: t("profile.pushStart"),
                    info:
                      singleVehicle.pushStart === true
                        ? t("home.yesButton")
                        : "No",
                    info2: "",
                    editable: true,
                  },
                  {
                    label: t("profile.remoteStart"),
                    info:
                      singleVehicle.remoteStart === true
                        ? t("home.yesButton")
                        : "No",
                    info2: "",
                    editable: true,
                  },
                ];

                return (
                  <Grid container spacing={1} key={i}>
                    <FormRows
                      items={vehicleItems}
                      editClick={handleEditClick}
                    />
                  </Grid>
                );
              })}
            </Carousel>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

VehicleInformation.propTypes = {
  vehicle: PropTypes.array.isRequired,
  editMode: PropTypes.func.isRequired,
  carouselIndex: PropTypes.number.isRequired,
  onVehicleChange: PropTypes.func.isRequired,
  map: PropTypes.func,
  states: PropTypes.array.isRequired,
  loadStates: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return { states: state.states };
}
const mapDispatchToProps = {
  loadStates,
};

export default connect(mapStateToProps, mapDispatchToProps)(VehicleInformation);
