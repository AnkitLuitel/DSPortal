import React, { useState, useEffect, forwardRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { updateOrCopyClientProfile } from "../_redux/actions/profileActions";
import { loadVehicle } from "../_redux/actions/vehicleActions";
import { PageLoader } from "@/_components";
import CodeInput from "./installationInfo/CodeInput";
import StateSelection from "./installationInfo/StateSelection";
import DeviceSelection from "./installationInfo/DeviceSelection";
import IDEntry from "./installationInfo/IDEntry";
import VehicleSelection from "./installationInfo/VehicleSelection";
import ProgramTypeSelection from "./installationInfo/ProgramTypeSelection";
import LossProtectionSelection from "./installationInfo/LossProtectionSelection";
import { LifeSafer } from "@/_helpers/BrandConstants";

import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Slide from "@mui/material/Slide";
import { makeStyles } from "@mui/styles";
import {
  loadStates,
  loadProgramTypes,
} from "../_redux/actions/dataListActions";
import DeviceLength from "./installationInfo/DeviceLength";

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

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

function PersonalInfoEntry({
  profile,
  handlePersonalInfoCompleted,
  updateOrCopyClientProfile,
  vehicle,
  loadVehicle,
  loadProgramTypes,
  programTypes,
  loadStates,
  states,
  selectedDeviceType,
  setSelectedDeviceType
}) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const classes = useStyles();
  const { t } = useTranslation();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const brand = cookies.get("lsEnrollmentReferral") || LifeSafer;
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(countryCode === "USA" ? 1 : 2);
  const [invalidCode, setInvalidCode] = useState(false);
  const [deviceInfoPopup, setDeviceInfoPopup] = useState(false);
  const [deviceTypeLists,setDeviceTypeLists]=useState([]);
  // const [selectedDeviceType,setSelectedDeviceType]=useState(null)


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
  // const initialProfile = {
  //   cellPhone: profile[0].cellPhone,
  //   city: profile[0].city,
  //   clientID: profile[0].clientID,
  //   clientTypeID: profile[0].clientTypeID,
  //   contactFirstName: profile[0].contactFirstName,
  //   contactID: profile[0].contactID,
  //   contactLastName: profile[0].contactLastName,
  //   contactPhone: profile[0].contactPhone,
  //   convictionCounty: profile[0].convictionCounty,
  //   convictionDate: profile[0].convictionDate,
  //   convictionState: profile[0].convictionState,
  //   country: profile[0].country,
  //   county: profile[0].county,
  //   courtContactCellPhone: profile[0].courtContactCellPhone,
  //   courtContactEmail: profile[0].courtContactEmail,
  //   courtContactName: profile[0].courtContactName,
  //   courtContactPhone: profile[0].courtContactPhone,
  //   dlExpirationDate: profile[0].dlExpirationDate,
  //   dlNum: profile[0].dlNum,
  //   dlState: profile[0].dlState,
  //   dob: profile[0].dob,
  //   email: profile[0].email,
  //   emailContact: profile[0].emailContact,
  //   enrollmentCodeID: profile[0].enrollmentCodeID,
  //   firstName: profile[0].firstName,
  //   homeAddr1: profile[0].homeAddr1,
  //   homeAddr2: profile[0].homeAddr2,
  //   homePhone: profile[0].homePhone,
  //   jurisdictionID: user.jurisdictionID,
  //   languageID: profile[0].languageID,
  //   lastName: profile[0].lastName,
  //   passwordLastChanged: profile[0].passwordLastChanged,
  //   programType: profile[0].programType,
  //   state: profile[0].state,
  //   textContact: profile[0].textContact,
  //   userId: user.userId,
  //   zip: profile[0].zip,
  // };

  useEffect(() => {
    if (step === 3) {
      let instApptData = cookies.get("lifesaferInstallApt");
      //this will be implemented in a future sprint
      //for now, we keep IID
      // let updatedData = {
      //   DeviceTypes: profile[0].deviceTypes.split(","),
      // };
      let updatedData = {
        DeviceTypes: ["IID"],
      };
      if (profile !== undefined && profile[0].clientTypeID === 5) {
        updatedData = {
          DeviceTypes: ["PAM"],
        };
      } else if (profile !== undefined && profile[0].clientTypeID === 6) {
       updatedData = {
          DeviceTypes: ["ISA"],
        };
      }
      let newData = {
        ...instApptData,
        ...updatedData,
      };
      setCookie("lifesaferInstallApt", newData);
      if (deviceTypeLists.length === 1) {
        setStep(4); //if only one device, skip step 3 too
      }
    }
  }, [step]);

  useEffect(() => {
    // if initial state has been replaced by loaded program types
    if (programTypes[0].CurrentState === undefined) {
      // reset the cookie with newly loaded program types for changed state of conviction
      let newProgramTypes = programTypes;
      let cookieData = cookies.get("lifesaferInstallApt");
      cookieData = { ...cookieData, ProgramTypes: newProgramTypes };
      setCookie("lifesaferInstallApt", cookieData);
    }
  }, [programTypes]);

  function setCookie(cookieName, data) {
    cookies.set(cookieName, data, {
      path: "/",
      sameSite: "strict",
    });
  }

  const handleProfileUpdate = (newProfile) => {

    setSubmitting(true);
    let convictionC = null;
    if (newProfile.countyOfConviction === undefined) {
      if (newProfile.convictionCounty !== undefined) {
        convictionC = newProfile.convictionCounty;
      }
    } else {
      convictionC = newProfile.countyOfConviction;
    }
    let convictionS = null;
    if (newProfile.stateOfConviction === undefined) {
      if (newProfile.convictionState !== undefined) {
        convictionS = newProfile.convictionState;
      }
    } else {
      convictionS = newProfile.stateOfConviction;
    }
    //for USA. change if needed for another country
    if (convictionS !== null && convictionS.includes("State") === false) {
      convictionS = convictionS + " State";
    }
    let ClientID = newProfile.clientID;
    let clientProfile = {
      clientID: newProfile.clientID,
      userID: user.userId,
      enrollmentCodeID:
        newProfile.enrollmentCodeID === undefined ||
        newProfile.enrollmentCodeID === null
          ? 0
          : newProfile.enrollmentCodeID,
      stateOfConviction: convictionS,
      countyOfConviction: convictionC,
      dob: newProfile.dob,
      dlNum: newProfile.dlNum,
      dlState: newProfile.dlState,
      dlExpirationDate: newProfile.dlExpirationDate,
      protectionPlan:
        newProfile.protectionPlan === undefined
          ? false
          : newProfile.protectionPlan,
      programType:
        newProfile.programType === undefined ? null : newProfile.programType,
      clientTypeID:
        newProfile.clientTypeID === undefined ? 0 : newProfile.clientTypeID,
      brandIdentifier: brand,
      contractEnd: newProfile.contractEnd,
    };
    // if the state of conviction was changed during appointment scheduling get a new list of program types for that state.
    if (newProfile.stateOfConviction !== profile.convictionState) {
      loadProgramTypes(user.userId, newProfile.stateOfConviction);
    }
    //if state of conviction changed, load vehicles again // this logic needs to be double checked.
    if (newProfile.convictionState !== profile[0].convictionState) {
      let convictionS = null;
      if (newProfile.stateOfConviction === undefined) {
        if (newProfile.convictionState !== undefined) {
          convictionS = newProfile.convictionState;
        }
      } else {
        convictionS = newProfile.stateOfConviction;
      }
      //for USA. change if needed for another country
      if (convictionS !== null && convictionS.includes("State") === false) {
        convictionS = convictionS + " State";
      }
      loadVehicle(user.clientID, user.userId, convictionS).catch((error) => {
        console.log("Loading vehicle failed! " + error);
      });
    }

    updateOrCopyClientProfile(ClientID, clientProfile)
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
  };

  //STEPS:
  // 1. Enrollment Code Entry
  // 2. Conviction State/County Selection //skip if enrollment code entered
  // 3. Device Selection (Default IID)    //skip if only one device type for enrollment code
  // 4. State ID Entry
  // 5. Vehicle Information Entry
  // 6. Program Type Selection
  // -> Add Device Length (contractEnd)
  // 7. Loss Protection Selection
  // 8. Scheduling



  return (
    <div className={classes.content}>
      {profile[0].CurrentState === "Undefined" ? (
        <Grid
          container
          direction="row"
          justifyContent="center"
          style={{ marginTop: 50 }}
        >
          <PageLoader />
        </Grid>
      ) : (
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
                {step === 1 ? (
                  <>
                    <Typography>{t("appointments.installStep1")}</Typography>
                    {invalidCode === false ? (
                      <CodeInput
                        profile={profile}
                        submitting={submitting}
                        setSubmitting={setSubmitting}
                        setStep={setStep}
                        setInvalidCode={setInvalidCode}
                        handleProfileUpdate={handleProfileUpdate}
                        setDeviceTypeLists={setDeviceTypeLists}
                        setSelectedDeviceType={setSelectedDeviceType}
                      ></CodeInput>
                    ) : (
                      <></>
                    )}
                  </>
                ) : step === 2 ? (
                  <>
                    <Typography>
                      {t("appointments.installStep2.0") +
                        t(`brandInfo.brandName.${brand}`) +
                        t("appointments.installStep2.1")}
                    </Typography>
                    <StateSelection
                      profile={profile}
                      submitting={submitting}
                      setSubmitting={setSubmitting}
                      setStep={setStep}
                      handleProfileUpdate={handleProfileUpdate}
                      setDeviceTypeLists={setDeviceTypeLists}
                      setSelectedDeviceType={setSelectedDeviceType}
                      selectedDeviceType={selectedDeviceType}
                    ></StateSelection>
                  </>
                ) : step === 3 ? (
                  <>
                    <Typography>
                      {t("appointments.installStep3Part1")}
                      <Link
                        onClick={() => setDeviceInfoPopup(true)}
                        style={{ fontWeight: 600 }}
                      >
                        {t("appointments.installStep3ButtonLabel")}
                      </Link>
                      {t("appointments.installStep3Part2")}
                    </Typography>
                    <div style={{ padding: 10 }}></div>
                    <DeviceSelection
                      profile={profile}
                      submitting={submitting}
                      setSubmitting={setSubmitting}
                      setStep={setStep}
                      handleProfileUpdate={handleProfileUpdate}
                      deviceTypeLists={deviceTypeLists}
                      setSelectedDeviceType={setSelectedDeviceType}
                    ></DeviceSelection>
                  </>
                ) : step === 4 ? (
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
                        selectedDeviceType={selectedDeviceType}
                      ></IDEntry>
                    </Grid>
                  </Grid>
                ) : step === 5 ? (
                  <Grid container direction="column">
                    <Grid item>
                      <Typography>{t("appointments.vehInfoTitle")}</Typography>
                    </Grid>
                    <Grid item>
                      <VehicleSelection
                        profile={profile}
                        setStep={setStep}
                        submitting={submitting}
                        setSubmitting={setSubmitting}
                        vehicle={vehicle}
                      ></VehicleSelection>
                    </Grid>
                  </Grid>
                ) : step === 6 ? (
                  <ProgramTypeSelection
                    profile={profile}
                    handleProfileUpdate={handleProfileUpdate}
                    setStep={setStep}
                    submitting={submitting}
                    setSubmitting={setSubmitting}
                  ></ProgramTypeSelection>
                ) : step === 7 ? (
                  <DeviceLength
                    profile={profile}
                    submitting={submitting}
                    setStep={setStep}
                    handleProfileUpdate={handleProfileUpdate}
                  ></DeviceLength>
                ) : step === 8 ? (
                  <LossProtectionSelection
                    profile={profile}
                    handleProfileUpdate={handleProfileUpdate}
                    submitting={submitting}
                    setSubmitting={setSubmitting}
                    handlePersonalInfoCompleted={handlePersonalInfoCompleted}
                  ></LossProtectionSelection>
                ) : (
                  <></>
                )}
              </div>
            </div>
          </Grid>
        </Grid>
      )}
      <Grid container direction="row">
        <Grid item>
          <Dialog
            open={deviceInfoPopup}
            TransitionComponent={Transition}
            keepMounted
            onClose={() => setDeviceInfoPopup(false)}
          >
            <DialogTitle
              style={{
                //backgroundColor: brandColors[brand].primary,
                color: "#fff",
              }}
            >
              {t(`brandInfo.brandName.${brand}`) +
                t("appointments.devicePopupTitle")}
            </DialogTitle>
            <DialogContent>
              <DialogContentText>
                <b>
                  <u>{t("appointments.IIDButtonLabel")} (IID)</u>
                </b>
                {" - "}
                {t("appointments.devicePopupPart1")}
                <br />
                <br />
                <b>
                  <u>{t("appointments.PAMButtonLabel")} (PAM)</u>
                </b>
                {" - "}
                {t("appointments.devicePopupPart2")}
                
                <br />
                <br />
                <b>
                  <u>{t("appointments.ISAButtonLabel")} (ISA)</u>
                </b>
                {" - "}
                {t("appointments.devicePopupPart3")}

              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDeviceInfoPopup(false)} color="primary">
                {t("appointments.devicePopupButtonLabel")}
              </Button>
            </DialogActions>
          </Dialog>
        </Grid>
      </Grid>
    </div>
  );
}

PersonalInfoEntry.propTypes = {
  profile: PropTypes.array.isRequired,
  handlePersonalInfoCompleted: PropTypes.func.isRequired,
  updateOrCopyClientProfile: PropTypes.func,
  vehicle: PropTypes.array,
  loadVehicle: PropTypes.func,
  loadStates: PropTypes.func.isRequired,
  states: PropTypes.array.isRequired,
  loadProgramTypes: PropTypes.func.isRequired,
  programTypes: PropTypes.array.isRequired,
  selectedDeviceType:PropTypes.number,
  setSelectedDeviceType:PropTypes.func,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    vehicle: state.vehicle,
    states: state.states,
    programTypes: state.programTypes,
  };
}

const mapDispatchToProps = {
  updateOrCopyClientProfile,
  loadVehicle,
  loadStates,
  loadProgramTypes,
};

export default connect(mapStateToProps, mapDispatchToProps)(PersonalInfoEntry);
