import React from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import IDEntry from "./IDEntry";
import VehicleSelection from "./VehicleSelection";
import ProgramTypeSelection from "./ProgramTypeSelection";
import LossProtectionSelection from "./LossProtectionSelection";
import { Grid } from "@mui/material";
import Typography from "@mui/material/Typography";
import DeviceLength from "./DeviceLength";

const OtherInfo = ({
  profile,
  vehicle,
  submitting,
  setSubmitting,
  step,
  setStep,
  handleProfileUpdate,
}) => {
  const { t } = useTranslation();

  return (
    <div>
      {step === 4 ? (
        <Grid container direction="column">
          <Grid item>
            <Typography>{t("appointments.IDInfoTitle")}</Typography>
          </Grid>
          <Grid item>
            <IDEntry
              profile={profile}
              setStep={setStep}
              submitting={submitting}
              setSubmitting={setSubmitting}
              handleProfileUpdate={handleProfileUpdate}
            ></IDEntry>
          </Grid>
        </Grid>
      ) : null}
      {step === 6 ? (
        <Grid container direction="column">
          <Grid item>
            <Typography>{t("appointments.IDInfoTitle")}</Typography>
          </Grid>
          <Grid item>
            <VehicleSelection
              profile={profile}
              setStep={setStep}
              submitting={submitting}
              setSubmitting={setSubmitting}
              saveUpdates={handleProfileUpdate}
              vehicle={vehicle}
            ></VehicleSelection>
          </Grid>
        </Grid>
      ) : null}
      {step === 7 ? (
        <ProgramTypeSelection
          profile={profile}
          saveUpdates={handleProfileUpdate}
          setStep={setStep}
          submitting={submitting}
          setSubmitting={setSubmitting}
        ></ProgramTypeSelection>
      ) : null}
      {step === 8 ? (
        <DeviceLength
          profile={profile}
          setStep={setStep}
          submitting={submitting}
          setSubmitting={setSubmitting}
        ></DeviceLength>
      ) : null}
      {step === 9 ? <LossProtectionSelection></LossProtectionSelection> : null}
    </div>
  );
};

OtherInfo.propTypes = {
  profile: PropTypes.array,
  vehicle: PropTypes.array,
  handleProfileUpdate: PropTypes.func.isRequired,
  step: PropTypes.number.isRequired,
  setStep: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    vehicle: state.vehicle,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(OtherInfo);
