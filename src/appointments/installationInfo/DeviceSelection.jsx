import React, { useEffect } from "react";
import PropTypes from "prop-types";
// import Cookies from "universal-cookie";
import { connect } from "react-redux";
import { useTranslation } from "react-i18next";

import { SelectionButton } from "@/_helpers/customMUI";

import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import DirectionsWalk from "@mui/icons-material/DirectionsWalk";
import DirectionsCar from "@mui/icons-material/DirectionsCar";
import SpeedIcon from "@mui/icons-material/Speed";

const DeviceSelection = ({
  profile,
  submitting,
  setSubmitting,
  setStep,
  handleProfileUpdate,
  deviceTypeLists,
  setSelectedDeviceType,
  setDeviceType
}) => {
  const { t } = useTranslation();
  // const isMountedRef = useRef(null);
  // const cookies = new Cookies();
  // const lsInstallAptInfo = cookies.get("lifesaferInstallApt");

  const useStyles = makeStyles({
    btnPadding: {
      padding: 6,
    },
    hidden: {
      display: "none",
    },
    primaryOverRideSecondary: {
      color: "#1C355E",
      backgroundColor: "#E2E2E2",
      borderRadius: 4,
      "&:hover": {
        backgroundColor: "#B4B4B4",
        boxShadow:
          "0px 2px 4px -1px rgb(0 0 0 / 20%), 0px 4px 5px 0px rgb(0 0 0 / 14%), 0px 1px 10px 0px rgb(0 0 0 / 12%)",
      },
    },
  });
  const classes = useStyles();

  const handleSelectedDevice = (selectedDevice) => {
    setSubmitting(true);
    let deviceType=selectedDevice==="Speed" ? "ISA" : selectedDevice;
if(setDeviceType )
{
  setDeviceType(deviceType)

}
    let clientTypeId = 1;
    if (selectedDevice === "IID" || selectedDevice === "Interlock") {
      clientTypeId = 1;
    } else if (selectedDevice === "PAM" || selectedDevice === "Portable") {
      clientTypeId = 5;
    } else if (selectedDevice === "ISA" || selectedDevice === "Speed") {
      clientTypeId = 6;
    }

    setSelectedDeviceType(clientTypeId)

    let updatedData = {
      clientTypeID: clientTypeId,
    };
    let newData = {
      ...profile[0],
      ...updatedData,
    };

    handleProfileUpdate(newData);
    setStep((prev)=>prev + 1);
    setSubmitting(false);
  };

  // useEffect(() => {
  //   isMountedRef.current = true;
  //   if (isMountedRef.current) {
  //     //if there is one device only for the given enrollment code, use that one.
  //     if (
  //       lsInstallAptInfo !== undefined &&
  //       lsInstallAptInfo.DeviceTypes !== undefined &&
  //       lsInstallAptInfo.DeviceTypes.length === 1
  //     ) {
  //       handleSelectedDevice(lsInstallAptInfo.DeviceTypes[0]);
  //     }
  //   }
  //   return () => (isMountedRef.current = false);
  // }, []);

  useEffect(() => {
    if (deviceTypeLists[0]?.length === 1) {
      handleSelectedDevice(deviceTypeLists[0]);
    }
  }, [deviceTypeLists]);

  return (
    <div>
      <Grid container direction="column" alignItems="center">
        <Grid
          item
          className={
            deviceTypeLists?.includes("Interlock") || deviceTypeLists?.includes("IID")
              ? classes.btnPadding
              : classes.hidden
          }
        >
          <SelectionButton
            size="medium"
            variant="contained"
            color="secondary"
            className={classes.primaryOverRideSecondary}
            disabled={submitting}
            onClick={() => handleSelectedDevice("IID")}
            startIcon={<DirectionsCar />}
          >
            {t("appointments.IIDButtonLabel")}
          </SelectionButton>
        </Grid>
        <Grid
          item
          style={{ paddingTop: 12 }}
          className={
            deviceTypeLists?.includes("Portable") || deviceTypeLists?.includes("PAM")
              ? classes.btnPadding
              : classes.hidden
          }
        >
          <SelectionButton
            size="medium"
            variant="contained"
            color="secondary"
            className={classes.primaryOverRideSecondary}
            disabled={submitting}
            onClick={() => handleSelectedDevice("PAM")}
            startIcon={<DirectionsWalk />}
          >
            {t("appointments.PAMButtonLabel")}
          </SelectionButton>
        </Grid>

        <Grid
          item
          style={{ paddingTop: 12 }}
          className={
            deviceTypeLists?.includes("Speed") || deviceTypeLists?.includes("ISA")
              ? classes.btnPadding
              : classes.hidden
          }
        >
          <SelectionButton
            size="medium"
            variant="contained"
            color="secondary"
            className={classes.primaryOverRideSecondary}
            disabled={submitting}
            onClick={() => handleSelectedDevice("Speed")}
            startIcon={<SpeedIcon />}
          >
            {t("appointments.ISAButtonLabel")}
          </SelectionButton>
        </Grid>
      </Grid>
    </div>
  );
};

DeviceSelection.propTypes = {
  profile: PropTypes.array.isRequired,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func.isRequired,
  setStep: PropTypes.func.isRequired,
  updateEnrollee: PropTypes.func,
  handleProfileUpdate: PropTypes.func.isRequired,
  deviceTypeLists: PropTypes.array,
  setSelectedDeviceType:PropTypes.func,
  setDeviceType:PropTypes.func,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(DeviceSelection);

