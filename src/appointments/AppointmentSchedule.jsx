import React, { useState, useEffect, useRef } from "react";
import { Link as RouterLink, Redirect } from "react-router-dom";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";
import subDays from "date-fns/subDays";
import isWithinInterval from "date-fns/isWithinInterval";

import { loadVehicle } from "../_redux/actions/vehicleActions";
import {
  loadProfile,
  updateOrCopyClientProfile,
} from "../_redux/actions/profileActions";
import { loadAvailableServices } from "../_redux/actions/appointmentActions";
import { ConfirmationDialog, PageLoader } from "@/_components";
import { appointmentTypes, history } from "@/_helpers";

import AppointmentLocations from "./AppointmentLocation";
import AppointmentTypeSelect from "./AppointmentTypeSelect";
import DeviceSelect from "./DeviceSelect";
import LocationSchedule from "./LocationSchedule";
import PersonalInfoEntry from "./PersonalInfoEntry";
import clsx from "clsx";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepButton from "@mui/material/StepButton";
import StepLabel from "@mui/material/StepLabel";
import StepConnector from "@mui/material/StepConnector";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import CloseIcon from "@mui/icons-material/Close";

import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StoreIcon from "@mui/icons-material/Store";
import BuildIcon from "@mui/icons-material/Build";
import DateRangeIcon from "@mui/icons-material/DateRange";
import DeviceSelection from "./installationInfo/DeviceSelection";
import { LifeSafer } from "@/_helpers/BrandConstants";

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

const useStyles = makeStyles((theme) => ({
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: {
      padding: theme.spacing(6),
    },
    [theme.breakpoints.down("md")]: {
      paddingTop: theme.spacing(4),
      alignContent: "center",
    },
    [theme.breakpoints.down("sm")]: {
      paddingTop: theme.spacing(1),
      marginLeft: 5,
    },
  },
  stepper: {
    backgroundColor: "inherit",
    [theme.breakpoints.down("sm")]: {
      padding: 10,
    },
    width: "100%",
  },
  instructions: {
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),
  },
  headerGrid: {
    [theme.breakpoints.only("sm")]: { padding: 10 },
    [theme.breakpoints.down("sm")]: { paddingTop: 10, paddingBottom: 10 },
  },
}));

const pageTitle = "LifeSafer - Appointments";

const ColorlibConnector = withStyles({
  alternativeLabel: {
    top: 22,
  },
  active: {
    "& $line": {
      backgroundImage:
        "linear-gradient( 136deg, rgb(72,113,34) 0%, rgb(118,188,33) 50%, rgb(84,195,97) 100%)",
    },
  },
  completed: {
    "& $line": {
      backgroundImage:
        "linear-gradient( 136deg, rgb(72,113,34) 0%, rgb(118,188,33) 50%, rgb(84,195,97) 100%)",
    },
  },
  line: {
    height: 3,
    border: 0,
    backgroundColor: "#eaeaf0",
    borderRadius: 1,
  },
})(StepConnector);

const useColorlibStepIconStyles = makeStyles({
  root: {
    backgroundColor: "#ccc",
    zIndex: 1,
    color: "#fff",
    width: 50,
    height: 50,
    display: "flex",
    borderRadius: "50%",
    justifyContent: "center",
    alignItems: "center",
  },
  active: {
    backgroundImage:
      "linear-gradient( 136deg, rgb(72,113,34) 0%, rgb(118,188,33) 50%, rgb(84,195,97) 100%)",
    boxShadow: "0 4px 10px 0 rgba(0,0,0,.25)",
  },
  completed: {
    backgroundImage:
      "linear-gradient( 136deg, rgb(72,113,34) 0%, rgb(118,188,33) 50%, rgb(84,195,97) 100%)",
  },
});

function ColorlibStepIcon(props) {
  const classes = useColorlibStepIconStyles();
  const { active, completed } = props;

  const icons = {
    1: <PersonOutlineIcon />,
    2: <StoreIcon />,
    3: <BuildIcon />,
    4: <DateRangeIcon />,
  };

  ColorlibStepIcon.propTypes = {
    active: PropTypes.bool.isRequired,
    completed: PropTypes.bool.isRequired,
    icon: PropTypes.number.isRequired,
    location: PropTypes.object,
  };

  return (
    <div
      className={clsx(classes.root, {
        [classes.active]: active,
        [classes.completed]: completed,
      })}
    >
      {icons[String(props.icon)]}
    </div>
  );
}

function ColorlibStepIconForInstall(props) {
  const classes = useColorlibStepIconStyles();
  const { active, completed } = props;

  const icons = {
    1: <PersonOutlineIcon />,
    2: <StoreIcon />,
    3: <BuildIcon />,
    4: <DateRangeIcon />,
  };

  ColorlibStepIconForInstall.propTypes = {
    active: PropTypes.bool.isRequired,
    completed: PropTypes.bool.isRequired,
    icon: PropTypes.number.isRequired,
    location: PropTypes.object,
  };

  return (
    <div
      className={clsx(classes.root, {
        [classes.active]: active,
        [classes.completed]: completed,
      })}
    >
      {icons[String(props.icon)]}
    </div>
  );
}

function AppointmentSchedule({
  devices,
  vehicle,
  loadVehicle,
  profile,
  loadProfile,
  // availableServices, // code cleanup
  loadAvailableServices,
  updateOrCopyClientProfile,
  ...props
}) {
  const classes = useStyles();
  const { t } = useTranslation();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const [activeStep, setActiveStep] = useState(-1);
  const [selectedLocationID, setLocationID] = useState(0);
  const [selectedAppointmentTypeID, setAppointmentType] = useState(0);
  const [selectedDevice, setSelectedDevice] = useState();
  const [selectedVehicle, setSelectedVehicle] = useState();
  const [showDeviceSelect, setShowDeviceSelect] = useState();
  const [availableSteps, setAvailableSteps] = useState([]);
  const [isFlowReady, setIsFlowReady] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deinstallApptOpen, setDeinstallApptOpen] = useState(false);
  const [isDirty, setIsDirty] = useState();
  const [isPastLockout, setIsPastLockout] = useState(false);
  const [isWithin24Lockout, setIsWithin24Lockout] = useState(false);
  const [installAppt, setInstallAppt] = useState(true);
  // const [rescheduleInstall, setRescheduleInstall] = useState(false); // code cleanup

  const [installDevice, setInstallDevice] = useState(null);
  const [installApptTypeID, setInstallApptTypeID] = useState(1);
  const [installVehicle, setInstallVehicle] = useState(0);
  const [deviceTypeLists, setDeviceTypeLists] = useState([]);

  let instInfo = cookies.get("lifesaferInstallApt");
  const [selectedDeviceType, setSelectedDeviceType] = useState(null);
  const [deviceType, setDeviceType] = useState(null)
  const [hasInstalledDevice, setHasInstalledDevice] = useState(false)


  // let deviceType =
  //   selectedDeviceType === 6
  //     ? "ISA"
  //     : selectedDeviceType === 5
  //       ? " PAM"
  //       : "IID";

  const [submitting, setSubmitting] = useState(false);
  const brand = cookies.get("lsEnrollmentReferral") || LifeSafer;
  const isRescheduling = !!props?.location?.apptProps?.appt;
  const isMultiDeviceFlow = installAppt === false && devices?.length > 1 && !isRescheduling;

  function getSteps() {
    return availableSteps;
  }
  const steps = getSteps();

  useEffect(() => {
    isMountedRef.current = true;
    if (
      props.location.cleanProps !== undefined &&
      props.location.cleanProps.dirty !== undefined
    ) {
      setIsDirty(props.location.cleanProps.dirty);
    } else {
      setIsDirty(true);
    }

    if (
      props.location.apptProps !== undefined &&
      props.location.apptProps.appt !== undefined &&
      devices[0].CurrentState !== "Undefined" &&
      vehicle[0].CurrentState !== "Undefined"
    ) {
      setLocationID(
        props.location.apptProps.appt.LocationID ||
          props.location.apptProps.appt.locationID,
      );
      setAppointmentType(props.location.apptProps.appt.appointmentTypeID);

      let myDevice = {};
      if (props.location.apptProps.appt.vehicleID === null) {
        myDevice = devices.filter((x) => x.unitType === "PAM");
      } else {
        myDevice = devices.filter(
          (x) => x.vehicleId === props.location.apptProps.appt.vehicleID,
        );
      }
      setSelectedDevice(myDevice[0]);
    }

    if (vehicle[0].CurrentState === "Undefined") {
      let convictionS = null;
      if (profile[0].stateOfConviction === undefined) {
        if (profile[0].convictionState !== undefined) {
          convictionS = profile[0].convictionState;
        }
      } else {
        convictionS = profile[0].stateOfConviction;
      }
      //for USA. change if needed for another country
      if (convictionS !== null && convictionS.includes("State") === false) {
        convictionS = convictionS + " State";
      }
      loadVehicle(user.clientID, user.userId, convictionS).catch((error) => {
        console.log("Loading vehicle failed! " + error);
      });
    }

    if (profile === undefined || profile[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadProfile(user.clientID).catch((error) => {
          console.log("Loading profile failed! " + error);
        });
      }
    }

    if (installAppt === true) {
      getInstallInfo();
    }

    return () => (isMountedRef.current = false);
  }, []);


  useEffect(() => {
    if (installAppt === true) {
      let convictionS = null;
      if (profile[0].stateOfConviction === undefined) {
        if (profile[0].convictionState !== undefined) {
          convictionS = profile[0].convictionState;
        }
      } else {
        convictionS = profile[0].stateOfConviction;
      }
      //for USA. change if needed for another country
      if (convictionS !== null && convictionS.includes("State") === false) {
        convictionS = convictionS + " State";
      }
      loadVehicle(user.clientID, user.userId, convictionS).catch((error) => {
        console.log("Loading vehicle failed! " + error);
      });
    }
  }, [profile]);

  useEffect(() => {
    if (profile[0]?.CurrentState !== "Undefined" && !props.location.apptProps && selectedLocationID > 0) {
      let uType = "IID";
      if (profile !== undefined && profile[0].clientTypeID === 5) uType = "PAM";
      if (profile !== undefined && profile[0].clientTypeID === 6) uType = "ISA";
      if (installAppt === true && selectedLocationID > 0) {
        loadAvailableServices(selectedLocationID, uType);
      } else {
        if (installAppt === true && user?.locationID) {
          loadAvailableServices(user?.locationID, uType);
        }
      }
    }
  }, [selectedLocationID]);
  
  useEffect(() => {
    if (!devices?.[0] || devices[0].CurrentState === "Undefined") {
      setIsFlowReady(false);
      return;
    }

    if (
      devices[0].CurrentState !== "Undefined" &&
      devices[0].CurrentState !== "None" &&
      props.location.apptProps !== undefined &&
      props.location.apptProps.appt !== undefined
    ) {
      //reschedule existing appointment, not install
      setAvailableSteps(["scheduleButton"]);
      setInstallAppt(false);
      setActiveStep(2);
    } else if (
      devices[0].CurrentState !== "Undefined" &&
      devices[0].CurrentState !== "None" &&
      props.location.apptProps === undefined
    ) {
      //schedule new appointment, not install
      setAvailableSteps([
        "personalInfo",
        "location",
        "service",
        "scheduleButton",
      ]);
      // if(devices[0].length>1)
      // {
      // setAvailableSteps(["personalInfo","location", "service", "scheduleButton"]);
      // }else{
      // setAvailableSteps(["location", "service", "scheduleButton"]);
      // }

      setInstallAppt(false);
    } else if (
      (devices[0].CurrentState === "Undefined" ||
        devices[0].CurrentState === "None") &&
      props.location.apptProps !== undefined &&
      props.location.apptProps.appt !== undefined
    ) {
      //reschedule existing install appt
      setAvailableSteps(["scheduleButton"]);
      setInstallAppt(false);
      // setRescheduleInstall(true); // code cleanup
      setActiveStep(2);
    } else {
      //schedule new install
      setAvailableSteps(["personalInfo", "location", "scheduleButton"]);
      setInstallAppt(true);
      setActiveStep(0);
    }

    setIsFlowReady(true);
  }, [devices]);



  useEffect(() => {
    if (
      devices[0].CurrentState !== "Undefined" &&
      devices[0].CurrentState !== "None" &&
      (props.location.apptProps === undefined ||
        props.location.apptProps.appt === undefined)
    ) {
      setSelectedDevice(devices[0]);

      if (
        devices[0].vehicleId !== "Undefined" &&
        vehicle[0].CurrentState !== "Undefined" &&
        vehicle[0].CurrentState !== "None" &&
        devices[0].vehicleId > 0
      ) {
        let selectVehicle = vehicle.filter(
          (x) => x.vehicleId === devices[0].vehicleId,
        );

        if (selectVehicle[0] !== "Undefined") {
          setSelectedVehicle(selectVehicle[0]);
        } else {
          setSelectedVehicle(undefined);
        }
      } else {
        setSelectedVehicle(undefined);
      }

      if (devices.length > 1) {
        setShowDeviceSelect(true);
        setHasInstalledDevice(true)
      setAvailableSteps([
          "location",
          "service",
          "scheduleButton",
        ]);


      } else if (props.location.apptProps === undefined) {
        setActiveStep(1);

      }
    } else if (installAppt === true) {
      if (installVehicle !== undefined && installVehicle > 0) {
        let selectVehicle = vehicle.filter(
          (x) => x.vehicleId === installVehicle,
        );
        if (selectVehicle[0] !== "Undefined") {
          setSelectedVehicle(selectVehicle[0]);
        } else {
          setSelectedVehicle(undefined);
        }
      } else {
        setSelectedVehicle(undefined);
      }
    }
  }, [vehicle, installVehicle]);

  useEffect(() => {
    if (selectedDevice !== undefined && selectedDevice?.unitType !=="PAM") {
      if (new Date(selectedDevice.lockoutDate) < new Date()) {
        setIsPastLockout(true);
      }
      // See if lockout falls within the next 24 hours
      let curDate = new Date();
      let lockoutDate = new Date(selectedDevice.lockoutDate);
      let lockoutDateMinus1 = subDays(lockoutDate, 1);
      let lockoutIn24 = false;
      lockoutIn24 = isWithinInterval(curDate, {
        start: lockoutDateMinus1,
        end: lockoutDate,
      });
      setIsWithin24Lockout(lockoutIn24);
    }
  }, [selectedDevice]);

  useEffect(() => {
    if(hasInstalledDevice)
    {
        setDeviceType(selectedDevice?.unitType);

    }
    else if (selectedDeviceType === null) {
      if (devices.length === 1) {
        let deviceType = devices[0]?.unitType;
        setDeviceType(deviceType);
      }
    }else { 
        let deviceType =
          selectedDeviceType === 6
            ? "ISA"
            : selectedDeviceType === 5
              ? "PAM"
              : "IID";
        setDeviceType(deviceType);
      }
  }, [devices, selectedDeviceType,selectedDevice]);

  function getInstallInfo() {
    instInfo = cookies.get("lifesaferInstallApt");
    // if (step === 0) clearInstallCookies();
    // else if (step === 1) {
    if (profile[0].clientTypeID === 1) {
      setInstallApptTypeID(1); //IID Install

      if (
        vehicle[0].CurrentState === "Undefined" &&
        profile[0].CurrentState !== "Undefined"
      ) {
        let convictionS = null;
        if (profile[0].stateOfConviction === undefined) {
          if (profile[0].convictionState !== undefined) {
            convictionS = profile[0].convictionState;
          }
        } else {
          convictionS = profile[0].stateOfConviction;
        }
        //for USA. change if needed for another country
        if (convictionS !== null && convictionS.includes("State") === false) {
          convictionS = convictionS + " State";
        }
        loadVehicle(user.clientID, user.userId, convictionS).catch((error) => {
          console.log("Loading vehicle failed! " + error);
        });
      }
      if (instInfo !== undefined && instInfo.selectedVehicleID !== undefined) {
        setInstallDevice({
          unitId: 0,
          unitName: "",
          unitType: "IID",
          installDate: "",
          vehicleId: instInfo?.selectedVehicleID,
          lockoutDate: "",
        });

        let convictionS = null;
        if (profile[0].stateOfConviction === undefined) {
          if (profile[0].convictionState !== undefined) {
            convictionS = profile[0].convictionState;
          }
        } else {
          convictionS = profile[0].stateOfConviction;
        }
        //for USA. change if needed for another country
        if (convictionS !== null && convictionS.includes("State") === false) {
          convictionS = convictionS + " State";
        }
        loadVehicle(user.clientID, user.userId, convictionS).catch((error) => {
          console.log("Loading vehicle failed! " + error);
        });
        setInstallVehicle(instInfo.selectedVehicleID);
      } else {
        setInstallDevice({
          unitId: 0,
          unitName: "",
          unitType: "IID",
          installDate: "",
          vehicleId: 0,
          lockoutDate: "",
        });
        setInstallVehicle(0);
      }
    } else if (profile[0].clientTypeID === 5) {
      setInstallDevice({
        unitId: 0,
        unitName: "",
        unitType: "PAM",
        installDate: "",
        vehicleId: 0,
        lockoutDate: "",
      });
      setInstallApptTypeID(6); //PAM Install
    } else if (profile[0].clientTypeID === 6) {
      setInstallDevice({
        unitId: 0,
        unitName: "",
        unitType: "ISA",
        installDate: "",
        vehicleId: instInfo?.selectedVehicleID,
        lockoutDate: "",
      });
      let convictionS = null;
        if (profile[0].stateOfConviction === undefined) {
          if (profile[0].convictionState !== undefined) {
            convictionS = profile[0].convictionState;
          }
        } else {
          convictionS = profile[0].stateOfConviction;
        }
        //for USA. change if needed for another country
        if (convictionS !== null && convictionS.includes("State") === false) {
          convictionS = convictionS + " State";
        }
       loadVehicle(user.clientID, user.userId, convictionS).catch((error) => {
          console.log("Loading vehicle failed! " + error);
        });
      setInstallApptTypeID(9);
    }
    if (
      props.location.apptProps !== undefined &&
      props.location.apptProps.appt !== undefined &&
      (props.location.apptProps.appt.appointmentTypeID === 1 ||
        props.location.apptProps.appt.appointmentTypeID === 290)
    ) {
      // setRescheduleInstall(true); // code cleanup
    }
  }

  
  function handlePersInfoCompleted() {
    getInstallInfo();
    handleNext();
  }

  function handleProfileUpdate(data) {
    let newData = {
      ...data,
      userID: user.userId,
      brandIdentifier: brand,
    };

    updateOrCopyClientProfile(user.clientID, newData)
      .then(() => {
        console.info(t("profile.updateComplete"));
      })
      .catch((error) => {
        let errMess = error.message;
        errMess = errMess.split(":").pop().replace('"', "").slice(0, -2);
        console.error(t("notifications.updateFailed") + " " + errMess);
        console.error(error);
      })
      .finally(() => {
        setSubmitting(false);
      });
  }



  
  function getInstallStepContent(step) {
    switch (step) {
      case 0:
        return (
          <PersonalInfoEntry
            profile={profile}
            handlePersonalInfoCompleted={handlePersInfoCompleted}
            setSelectedDeviceType={setSelectedDeviceType}
            selectedDeviceType={selectedDeviceType}
          />
        );
      case 1:
        return (
          <AppointmentLocations
            appts={props.location.apptProps}
            handleSelectLocation={handleLocationSelected}
            // selectedDevice={installDevice}
            selectedDevice={deviceType}
            isInstallAppt={installAppt}
            profile={profile}
            selectedDeviceType={selectedDeviceType}
          />
        );
      case 2:
        return (
          <LocationSchedule
            appts={props.location.apptProps}
            LocationID={selectedLocationID}
            appointmentTypeID={installApptTypeID}
            // unitType={installDevice === undefined ? "" : installDevice.unitType}
            unitType={deviceType === undefined ? "" : deviceType}
            device={installDevice}
            selectedVehicle={selectedVehicle}
            selectedDeviceType={selectedDeviceType}
          />
        );
      default:
        return "Unknown step";
    }
  }


  useEffect(() => {
    if (installAppt !== false) {
      return;
    }

    const appointment = props?.location?.apptProps?.appt;
    const isRescheduling = !!appointment;
    const deviceTypeListArray = [];
    devices.forEach((x) => {
      if (x?.unitType) {
        deviceTypeListArray.push(x.unitType);
      }
    });
    setDeviceTypeLists(deviceTypeListArray);

    // if (devices.length !== 1) {
    //   return;
    // }

    let resolvedType = devices[0]?.unitType;
    if (isRescheduling) {
      const appointmentTypeID = appointment?.appointmentTypeID;
      const apptType =
        appointmentTypeID > 0
          ? appointmentTypes.getAppointmentType(appointmentTypeID)
          : null;
      const matchedDevice = apptType?.deviceType
        ? devices.find((device) => {
            const unitType = (device?.unitType || "").toUpperCase();
            const unitName = (device?.unitName || "").toUpperCase();
            const expectedType = apptType.deviceType.toUpperCase();
            return unitType === expectedType || unitName.includes(expectedType);
          })
        : null;
      const resolvedDevice = matchedDevice || devices[0];
      resolvedType = apptType?.deviceType || resolvedDevice?.unitType;

      if (matchedDevice) {
        setSelectedDevice(matchedDevice);
      }
    }

    const deviceType = resolvedType === "ISA" ? 6 : resolvedType === "PAM" ? 5 : 1;
    if (selectedLocationID > 0 && isRescheduling) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
    setSelectedDeviceType(deviceType);
  }, [devices, installAppt, selectedLocationID, props?.location?.apptProps]);

  // useEffect(() => {
  //   if (installAppt === false) {
  //     // if (devices.length > 1) {
  //     const deviceTypeListArray = [];
  //     devices.forEach((x) => {
  //       if (x?.unitType) {
  //         deviceTypeListArray.push(x.unitType);
  //       }
  //     });

  //     setDeviceTypeLists(deviceTypeListArray);
  //     if (devices.length === 1) {
  //       let deviceType =
  //         devices[0]?.unitType === "ISA"
  //           ? 6
  //           : devices[0]?.unitType === "PAM"
  //             ? 5
  //             : 1;

  //             if(selectedLocationID > 0)
  //             {
  //               setActiveStep((prevActiveStep) => prevActiveStep + 1);
  //             }
  //       setSelectedDeviceType(deviceType);
  //     }
  //   }
  // }, [devices, installAppt]);
  
  function getStepContent(step) {
    switch (step) {
      case 0:
        return (
          <Grid
            container
            direction="column"
            alignItems="left"
            justifyContent="left"
          >
            <Grid item style={{ paddingTop: 8, minHeight: 140 }}>
              <div>
                <div
                  style={{ textAlign: "center", maxWidth: 600, width: "100%" }}
                >
                  <DeviceSelection
                    profile={profile}
                    submitting={submitting}
                    setSubmitting={setSubmitting}
                    setStep={setActiveStep}
                    handleProfileUpdate={handleProfileUpdate}
                    deviceTypeLists={deviceTypeLists}
                    setSelectedDeviceType={setSelectedDeviceType}
                    setDeviceType={setDeviceType}
                  />
                </div>
              </div>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <AppointmentLocations
            appts={props.location.apptProps}
            handleSelectLocation={handleLocationSelected}
            // selectedDevice={selectedDevice}
            selectedDevice={deviceType}
            // selectedDevice={(!installDevice || installDevice===undefined || installDevice?.length===0) ? (deviceType? deviceType : "") : installDevice?.unitType }
            isInstallAppt={installAppt}
            profile={profile}
            selectedDeviceType={selectedDeviceType}
          />
        );
      case 2:
        return (
          <AppointmentTypeSelect
            appts={props.location.apptProps}
            LocationID={selectedLocationID}
            // unitType={
            //   selectedDevice === undefined ? "" : selectedDevice.unitType
            // }
            unitType={deviceType === undefined ? "" : deviceType}
            selectedDevice={selectedDevice}
            selectedVehicle={selectedVehicle}
            handleSelectAppointmentType={handleAppointmentTypeSelected}
            isPastLockout={isPastLockout}
            isWithin24Lockout={isWithin24Lockout}
            profile={profile}
            devices={devices}
            deviceTypeLists={deviceTypeLists}
            // setSelectedDeviceType={setSelectedDeviceType}
            setInstallDevice={setInstallDevice}
            // selectedDeviceType={selectedDeviceType}
          />
        );
      case 3:
        return (
          <LocationSchedule
            appts={props.location.apptProps}
            LocationID={selectedLocationID}
            appointmentTypeID={selectedAppointmentTypeID}
            // unitType={
            //   selectedDevice === undefined ? "" : selectedDevice.unitType
            // }
            // unitType={deviceType === undefined ? "" : deviceType}
            unitType={isMultiDeviceFlow ? deviceType :(!installDevice || installDevice===undefined || installDevice?.length===0) ? (deviceType? deviceType : "") : installDevice?.unitType }
            // unitType={(!installDevice || installDevice===undefined || installDevice?.length===0) ? (deviceType? deviceType : "") : installDevice?.unitType }
            device={selectedDevice}
            selectedVehicle={selectedVehicle}
            installDevice={installDevice}
            
          />
        );
      default:
        return "Unknown step";
    }
  }

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  const handleStep = (step) => () => {
    setActiveStep(step);
  };

  function handleLocationSelected(oLocation) {
    setLocationID(oLocation.locationID);
    if (
      installAppt === false &&
      oLocation.jurisdictionID !== user.jurisdictionID
    ) {
      setConfirmOpen(true);
    } else if (isMultiDeviceFlow) {
      setActiveStep(2);
    } else {
      handleNext();
    }
  }

  const handleRedirectToHelp = () => {
    history.push("/help");
  };

  const handleAppointmentTypeSelected = (iAppointmentTypeID) => {
    iAppointmentTypeID.stopPropagation;
    const aptTypeID = iAppointmentTypeID;
    if (aptTypeID === 5) {
      setDeinstallApptOpen(true);
    } else {
      setAppointmentType(aptTypeID);
      if (isMultiDeviceFlow) {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
      } else {
        handleNext();
      }
    }
  };

  document.title = pageTitle;

  // Keep hooks order stable by checking redirects after all hooks run.
  if (isDirty === true) {
    return <Redirect to="/appointments" />;
  }

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      {((
        devices[0].CurrentState === "Undefined" &&
        vehicle[0].CurrentState === "Undefined"
      ) ||
        !isFlowReady) ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : showDeviceSelect === true &&
        props.location.apptProps === undefined ? (
        <DeviceSelect
          selectedDevice={selectedDevice}
          setSelectedDevice={setSelectedDevice}
          setSelectedVehicle={setSelectedVehicle}
          setShowDeviceSelect={setShowDeviceSelect}
          setActiveStep={setActiveStep}
        />
      ) : (
        <Grid container direction="row" item xs={12}>
          <Grid container direction="row" className={classes.headerGrid}>
            <Grid container item xs={9} sm={6} justifyContent="flex-start">
              <Stepper
                activeStep={isMultiDeviceFlow ? activeStep - 1 : activeStep}
                connector={<ColorlibConnector />}
                className={classes.stepper}
                alternativeLabel
              >
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepButton
                      onClick={steps.length === (installAppt===false ? 4 : 3) ? handleStep(index) : null}
                    >
                      {installAppt === true ? (
                        <StepLabel
                          StepIconComponent={ColorlibStepIconForInstall}
                        >
                          {label === "scheduleButton"
                            ? t(`home.${label}`)
                            : t(`appointments.${label}`)}
                        </StepLabel>
                      ) : (
                        <StepLabel StepIconComponent={ColorlibStepIcon}>
                          <Typography sx={{ maxWidth: "70px" }}>
                            {label === "scheduleButton"
                              ? t(`home.${label}`)
                              : t(`appointments.${label}`)}
                          </Typography>
                        </StepLabel>
                      )}
                    </StepButton>
                  </Step>
                ))}
              </Stepper>
            </Grid>
            <Grid container item xs={2} sm={6} justifyContent="flex-end">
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
            <Grid container item justifyContent="flex-end">
              {activeStep === (isMultiDeviceFlow ? steps.length + 1 : steps.length) ? (
                <Grid item>
                  <Typography className={classes.instructions}>
                    All steps completed - you&apos;re finished
                  </Typography>
                  <Button onClick={handleReset} className={classes.button}>
                    Reset
                  </Button>
                </Grid>
              ) : (
                <>
                  <Grid container item>
                    {installAppt === false
                      ? getStepContent(activeStep)
                      : getInstallStepContent(activeStep)}
                    {/* {getStepContent(activeStep)} */}
                  </Grid>
                  <Grid
                    container
                    direction="row"
                    style={{ paddingLeft: 10, paddingRight: 10 }}
                  >
                    {selectedDevice === undefined ||
                    selectedDevice.lockoutDate === undefined ||
                    selectedDevice.lockoutDate === null ? null : (
                      <Grid
                        item
                        style={{ paddingTop: 28, textAlign: "center" }}
                      >
                        <Typography
                          style={{
                            fontStyle: "italic",
                            color: "#d1495b",
                            fontWeight: 600,
                          }}
                        >
                          * {t("appointments.lockoutAlertPart1")}{" "}
                          {selectedDevice.lockoutDate.split(" ")[0]}.{" "}
                          {t("appointments.lockoutAlertPart2")}{" "}
                          <Link
                            href="tel:+1-800-634-3077"
                            style={{ whiteSpace: "nowrap", color: "#d1495b" }}
                          >
                            {"(800) 634-3077"}
                          </Link>
                          .
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </>
              )}
            </Grid>
          </Grid>
          <Grid item>
            <ConfirmationDialog
              title={t("help.contactUs")}
              confirmBtnLabel={"OK"}
              cancelBtnLabel={t("appointments.cancel")}
              open={confirmOpen}
              setOpen={setConfirmOpen}
              onConfirm={() => handleRedirectToHelp()}
            >
              {t("appointments.apptLocContactUsMessage")}
            </ConfirmationDialog>
          </Grid>
          <Grid item>
            <ConfirmationDialog
              title={t("help.contactUs") + " - " + t("appointments.deinstall")}
              confirmBtnLabel={"OK"}
              cancelBtnLabel={t("appointments.cancel")}
              open={deinstallApptOpen}
              setOpen={setDeinstallApptOpen}
              onConfirm={() => handleRedirectToHelp()}
            >
              {t("appointments.apptDeinstallContactUsMessage")}
            </ConfirmationDialog>
          </Grid>
        </Grid>
      )}
    </div>
  );
}

AppointmentSchedule.propTypes = {
  active: PropTypes.object,
  completed: PropTypes.object,
  icon: PropTypes.string,
  devices: PropTypes.array,
  vehicle: PropTypes.array,
  loadVehicle: PropTypes.func.isRequired,
  location: PropTypes.object,
  profile: PropTypes.array,
  loadProfile: PropTypes.func,
  availableServices: PropTypes.array,
  updateOrCopyClientProfile: PropTypes.func,
  loadAvailableServices: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    devices: state.devices,
    vehicle: state.vehicle,
    availableServices: state.availableServices,
  };
}

const mapDispatchToProps = {
  loadVehicle,
  loadProfile,
  loadAvailableServices,
  updateOrCopyClientProfile,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AppointmentSchedule);
