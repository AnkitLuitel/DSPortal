import React, { useState } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";
import Cookies from "universal-cookie";

import { SquareButton } from "../../_helpers/customMUI";
import { SaveLoader } from "@/_components";
import NewVehicleEntry from "./NewVehicleEntry";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";

import SendIcon from "@mui/icons-material/Send";

const useStyles = makeStyles(() => ({
  radio: {
    "&$checked": {
      color: "#1c355e",
    },
  },
  checked: {},
}));

const VehicleSelection = ({
  profile,
  submitting,
  setSubmitting,
  setStep,
  vehicle,
}) => {
  const { t } = useTranslation();
  const cookies = new Cookies();
  const classes = useStyles();
  const [value, setValue] = useState("New Vehicle");
  const [showNewVehicleEntry, setShowNewVehicleEntry] = useState(false);

  const handleChange = (event) => {
    setValue(event.target.value);
  };

  const vehicleSelected = () => {
    setSubmitting(true);
    let selectedVehicle = {};
    if (value !== "New Vehicle") {
      let filteredVehicle = vehicle.filter(
        (x) => x.vehicleId === parseInt(value)
      );
      selectedVehicle = filteredVehicle[0];
      let instApptData = cookies.get("lifesaferInstallApt");
      let updatedData = {
        selectedVehicleID: selectedVehicle.vehicleId,
      };
      let newData = {
        ...instApptData,
        ...updatedData,
      };
      cookies.set("lifesaferInstallApt", newData, {
        path: "/",
        sameSite: "strict",
      });
      setStep(6);
      setSubmitting(false);
    }

    if (selectedVehicle !== undefined && selectedVehicle[0] !== undefined) {
      setStep(6);
      setSubmitting(false);
    } else {
      setSubmitting(false);
      setShowNewVehicleEntry(true);
    }
  };

  return (
    <Grid container direction="column" alignItems="center">
      {submitting === false && showNewVehicleEntry === false ? (
        <div>
          <FormControl component="fieldset">
            <RadioGroup value={value} onChange={handleChange}>
              {vehicle !== undefined &&
              vehicle.CurrentState !== "Undefined" &&
              vehicle[0].CurrentState !== "None" ? (
                vehicle.map((veh) => {
                  let vehLabel = "";
                  let sVehYear = "";
                  if (veh.vehYear !== undefined && veh.vehYear !== null)
                    sVehYear = veh.vehYear.toString();
                  vehLabel = sVehYear + " " + veh.make + " " + veh.model;
                  return (
                    <FormControlLabel
                      key={veh.vehicleId}
                      value={veh.vehicleId.toString()}
                      control={
                        <Radio
                          classes={{
                            root: classes.radio,
                            checked: classes.checked,
                          }}
                        />
                      }
                      label={vehLabel}
                    />
                  );
                })
              ) : (
                <></>
              )}
              <FormControlLabel
                value="New Vehicle"
                control={
                  <Radio
                    classes={{ root: classes.radio, checked: classes.checked }}
                  />
                }
                label={t("appointments.multiVehicleNew")}
              />
            </RadioGroup>
          </FormControl>
          <Grid item style={{ paddingTop: 10 }}>
            <SquareButton
              size="medium"
              variant="contained"
              color="primary"
              onClick={() => vehicleSelected()}
            >
              <SendIcon />
            </SquareButton>
          </Grid>
        </div>
      ) : submitting === false && showNewVehicleEntry === true ? (
        <NewVehicleEntry
          profile={profile}
          setStep={setStep}
          submitting={submitting}
          setSubmitting={setSubmitting}
          vehicle={vehicle}
        ></NewVehicleEntry>
      ) : submitting === true ? (
        <Grid item>
          <SaveLoader />
        </Grid>
      ) : (
        <></>
      )}
    </Grid>
  );
};

VehicleSelection.propTypes = {
  profile: PropTypes.array.isRequired,
  vehicle: PropTypes.array,
  setStep: PropTypes.func,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func,
  onChange: PropTypes.func,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    vehicle: state.vehicle,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(VehicleSelection);
