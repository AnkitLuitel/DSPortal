import React, { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import { toast } from "react-toastify";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { VehicleInfo } from "@/_helpers";
import { addVehicle, updateVehicle } from "../../_redux/actions/vehicleActions";
import { enrolleeService } from "@/_services";
import { SquareButton } from "../../_helpers/customMUI";
import { ConfirmationDialog, CarLoader } from "@/_components";
import { getVehicleData, makeVehicles } from "../../_api/vehicleApi";

import { withStyles } from "@mui/styles";
import Grid from "@mui/material/Grid";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";

import DriveEtaIcon from "@mui/icons-material/DriveEta";
import SendIcon from "@mui/icons-material/Send";
//import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import { stateFunctions } from "../../_helpers/US-States";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const NewVehicleEntry = ({
  profile,
  // vehicle, // code clean up
  addVehicle,
  updateVehicle,
  setSubmitting,
  setStep,
  states,
}) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const isMountedRef = useRef(null);
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const [tabValue, setTabValue] = useState(0);
  const [localSubmit, setLocalSubmit] = useState(false);
  const [currentMakeId, setCurrentMakeId] = useState();
  const [vehModelList, setVehModelList] = useState([]);
  const [vehInfo, setVehInfo] = useState();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmImage, setConfirmImage] = useState();
  const [confirmMessage, setConfirmMessage] = useState();
  const stateList = stateFunctions.mapStatesToList(states);
  const vehYearList = VehicleInfo.yearList();
  const [vehMakeList, setVehMakeList] = useState([]);

  const { t } = useTranslation();

  const StyledTabs = withStyles({
    root: { borderBottom: "1px solid #e8e8e8" },
    indicator: { backgroundColor: "#76BC21" },
  })(Tabs);

  const StyledTab = withStyles(() => ({
    root: {
      textTransform: "none", //This removes the all caps default state
      fontWeight: 400,
      "&$selected": {
        color: "#76BC21",
        fontWeight: 700,
      },
    },
    selected: {},
  }))((props) => <Tab {...props} />);

  const { register, errors, handleSubmit, control, setError, setValue } =
    useForm({
      mode: "onChange",
      reValidateMode: "onChange",
      shouldUnregister: false,
      defaultValues: {
        lpState:
          profile[0].vehicleInfo !== undefined &&
          JSON.stringify(profile[0].vehicleInfo) !== "{}"
            ? {
                abbrev: profile[0].vehicleInfo.issuingState,
                label: stateFunctions.getStateNameFromShortName(
                  profile[0].vehicleInfo.issuingState,
                  states
                ),
              }
            : {
                abbrev: "",
                label: "",
              },
        licensePlate:
          profile[0].vehicleInfo !== undefined &&
          JSON.stringify(profile[0].vehicleInfo) !== "{}"
            ? profile[0].vehicleInfo.licensePlate
            : null,
        vehYear:
          profile[0].vehicleInfo !== undefined &&
          JSON.stringify(profile[0].vehicleInfo) !== "{}"
            ? {
                code: profile[0].vehicleInfo.vehYear.toString(),
                label: profile[0].vehicleInfo.vehYear.toString(),
              }
            : {
                code: "",
                label: "",
              },
        vehMake:
          profile[0].vehicleInfo !== undefined &&
          JSON.stringify(profile[0].vehicleInfo) !== "{}"
            ? {
                code: VehicleInfo.findMakeId(profile[0].vehicleInfo.make),
                label: profile[0].vehicleInfo.make,
              }
            : {
                code: currentMakeId !== undefined ? currentMakeId : 251,
                label:
                  currentMakeId !== undefined
                    ? VehicleInfo.findMake(currentMakeId)
                    : "",
              },
        vehModel:
          profile[0].vehicleInfo !== undefined &&
          JSON.stringify(profile[0].vehicleInfo) !== "{}"
            ? {
                vehicleModelName: profile[0].vehicleInfo.model,
              }
            : {
                vehicleModelName: "",
              },
      },
    });

  const onSubmit = (data) => {
    // What tab are we on so we know what values to use
    if (tabValue === 0) {
      if (data.lpState.shortName === "") {
        setError("lpState", {
          type: "manual",
          message: t("appointments.stateRequired"),
        });
      } else {
        setLocalSubmit(true);
        let returnVehicleObj = {};
        let vehicleData = {};

        getVehicleData(data.lpState.shortName, data.licensePlate, countryCode)
          .then((x) => {
            returnVehicleObj = x;
            onSubmitVehicleData(data, returnVehicleObj, vehicleData);
          })
          .catch((error) => {
            console.log("License plate reader error: " + error);
          });
      }
    } else {
      let hasError = false;
      if (data.vehYear.code === "") {
        hasError = true;
        setError("vehYear", {
          type: "manual",
          message: t("appointments.vehYearRequired"),
        });
      }
      if (data.vehMake.code === "") {
        hasError = true;
        setError("vehMake", {
          type: "manual",
          message: t("appointments.vehMakeRequired"),
        });
      }
      if (data.vehModel.code === "") {
        hasError = true;
        setError("vehModel", {
          type: "manual",
          message: t("appointments.vehModelRequired"),
        });
      }

      if (hasError === false) {
        let vehicleData = {
          vehicleId:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? 0
              : profile[0].vehicleInfo.vehicleId,
          clientId: profile[0].clientID,
          color:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? "Need"
              : profile[0].vehicleInfo.color,
          issuingState:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? ""
              : profile[0].vehicleInfo.issuingState,
          licensePlate:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? ""
              : profile[0].vehicleInfo.licensePlate,
          make: data.vehMake.label,
          model: data.vehModel.vehicleModelName,
          pushStart:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? false
              : profile[0].vehicleInfo.pushStart,
          remoteStart:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? false
              : profile[0].vehicleInfo.remoteStart,
          userId: profile[0].userId,
          vehYear: parseInt(data.vehYear.code),
          vin:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? "CE - NEED VIN"
              : profile[0].vehicleInfo.vin,
        };
        onConfirm(vehicleData);
      }
    }
  };

  const onSubmitVehicleData = (data, returnVehicleObj, vehicleData) => {
    // 2. Extract return information if response is a success else take info how it is
    if (
      returnVehicleObj !== undefined &&
      JSON.stringify(returnVehicleObj) !== "{}" &&
      returnVehicleObj.vin !== null
    ) {
      // This a Identified New or Updated Vehicle
      vehicleData = {
        vehicleId:
          profile[0].vehicleInfo === undefined ||
          JSON.stringify(profile[0].vehicleInfo) === "{}"
            ? 0
            : profile[0].vehicleInfo.vehicleId,
        clientId: profile[0].clientID,
        color:
          profile[0].vehicleInfo === undefined ||
          JSON.stringify(profile[0].vehicleInfo) === "{}"
            ? "Need"
            : profile[0].vehicleInfo.color,
        issuingState: data.lpState.shortName,
        licensePlate: data.licensePlate,
        make: returnVehicleObj.carMake,
        model: returnVehicleObj.carModel,
        pushStart:
          profile[0].vehicleInfo === undefined ||
          JSON.stringify(profile[0].vehicleInfo) === "{}"
            ? false
            : profile[0].vehicleInfo.pushStart,
        remoteStart:
          profile[0].vehicleInfo === undefined ||
          JSON.stringify(profile[0].vehicleInfo) === "{}"
            ? false
            : profile[0].vehicleInfo.remoteStart,
        userId: profile[0].userId,
        vehYear: parseInt(returnVehicleObj.registrationYear),
        vin: returnVehicleObj.vin,
      };
      setVehInfo(vehicleData);

      // 3. Confirmation of Vehicle Year, Make, Model Popup
      const confirmBuilder =
        t("appointments.VINYearLabel") +
        returnVehicleObj.registrationYear +
        t("appointments.VINMakeLabel") +
        returnVehicleObj.carMake +
        t("appointments.VINModelLabel") +
        returnVehicleObj.carModel;
      setConfirmMessage(confirmBuilder);
      setConfirmImage(
        returnVehicleObj.imageURL === "" ? null : returnVehicleObj.imageURL
      );
      setConfirmOpen(true);
      setLocalSubmit(false);
    } else {
      if (
        (profile[0].vehicleInfo === undefined ||
          JSON.stringify(profile[0].vehicleInfo) === "{}") &&
        JSON.stringify(returnVehicleObj) !== "{}" &&
        returnVehicleObj.vin === null
      ) {
        // This an Unidentified New Vehicle
        vehicleData = {
          vehicleId:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? 0
              : profile[0].vehicleInfo.vehicleId,
          clientId: profile[0].clientID,
          color:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? "Need"
              : profile[0].vehicleInfo.color,
          issuingState: data.lpState.shortName,
          licensePlate: data.licensePlate,
          make:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? "Unknown/Other"
              : profile[0].vehicleInfo.make,
          model:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? "Need"
              : profile[0].vehicleInfo.model,
          pushStart:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? false
              : profile[0].vehicleInfo.pushStart,
          remoteStart:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? false
              : profile[0].vehicleInfo.remoteStart,
          userId: profile[0].userId,
          vehYear:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? 2000
              : profile[0].vehicleInfo.vehYear,
          vin:
            profile[0].vehicleInfo === undefined ||
            JSON.stringify(profile[0].vehicleInfo) === "{}"
              ? "CE - NEED VIN"
              : profile[0].vehicleInfo.vin,
        };
      }
      setLocalSubmit(false);
      onConfirm(vehicleData);
    }
  };

  const onConfirm = (data) => {
    setSubmitting(true);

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

    // let formattedLP = data.issuingState + ", Plate #: " + data.licensePlate; // code clean up
    let newData = {
      userId: user.userId,
      stateOfConviction: convictionS,
    };
    let updatedData = { ...data, ...newData };

    let instApptData = cookies.get("lifesaferInstallApt");
    // 1. Save/Update the vehicle if new get back vehicleId
    if (data.vehicleId > 0) {
      updateVehicle(updatedData)
        .then(() => {
          //sendClientUpdate(data, data.vehicleId, formattedLP);
          let updatedCookieData = {
            selectedVehicleID: data.vehicleId,
          };
          let newCookieData = {
            ...instApptData,
            ...updatedCookieData,
          };
          cookies.set("lifesaferInstallApt", newCookieData, {
            path: "/",
            sameSite: "strict",
          });
          console.log("Client vehicle updated");
          setStep(6);
          setSubmitting(false);
        })
        .catch((error) => {
          console.log("vehicle not updated: " + error);
          toast.error(t("appointments.vehSaveError"));
          setSubmitting(false);
        });
    } else {
      addVehicle(updatedData)
        .then((newVehicleId) => {
          console.log("New vehicle saved");

          let updatedCookieData = {
            selectedVehicleID: newVehicleId,
          };
          let newCookieData = {
            ...instApptData,
            ...updatedCookieData,
          };
          cookies.set("lifesaferInstallApt", newCookieData, {
            path: "/",
            sameSite: "strict",
          });
          setStep(6);
          setSubmitting(false);
        })
        .catch((error) => {
          console.log("New vehicle not saved: " + error);
          toast.error(t("appointments.vehSaveError"));
          setSubmitting(false);
        });
    }
  };

  const handleChange = (event, newValue) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    if (
      profile[0].vehicleInfo !== undefined &&
      JSON.stringify(profile[0].vehicleInfo) !== "{}"
    )
      setCurrentMakeId(VehicleInfo.findMakeId(profile[0].vehicleInfo.make));

    makeVehicles().then((vehicles) => {
      setVehMakeList(
        vehicles.map((vehicle) => ({
          code: vehicle.vehicleMakeId,
          label: vehicle.description,
        }))
      );
    });
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && currentMakeId !== undefined && tabValue === 1) {
      enrolleeService
        .loadVehicleModels(currentMakeId)
        .then((data) => {
          setVehModelList(data);
        })
        .catch((error) => {
          console.log("Loading models failed! " + error);
        });
    }
    return () => (isMountedRef.current = false);
  }, [currentMakeId, tabValue]);

  return (
    <>
      {localSubmit === true ? (
        <CarLoader />
      ) : (
        <>
          <div>
            <StyledTabs value={tabValue} onChange={handleChange} centered>
              <StyledTab
                label="License Plate Entry"
                icon={<DirectionsCarIcon />}
                {...a11yProps(0)}
              />
              <StyledTab
                label="Vehicle Info Entry"
                icon={<InfoIcon />}
                {...a11yProps(1)}
              />
            </StyledTabs>
          </div>
          <form className="form" onSubmit={handleSubmit(onSubmit)}>
            <TabPanel value={tabValue} index={0}>
              <Grid container alignItems="center" direction="column">
                <Grid item style={{ paddingTop: 12 }}>
                  <Controller
                    name="lpState"
                    render={(props) => (
                      <Autocomplete
                        {...props}
                        id="lpState"
                        style={{ width: 300 }}
                        options={stateList}
                        getOptionLabel={(option) => option.label}
                        isOptionEqualToValue={(option, value) =>
                          stateList !== undefined &&
                          stateList[0].CurrentState !== "Undefined" &&
                          stateList[0].CurrentState !== "None"
                            ? value.label === option.label
                            : true
                        }
                        onChange={(_, data) => props.onChange(data)}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            label={t("appointments.installStateLabel")}
                            placeholder={t(
                              "appointments.installStatePlaceholder"
                            )}
                            variant="outlined"
                            error={!!errors.lpState}
                            helperText={
                              errors.lpState ? errors.lpState.message : ""
                            }
                            InputLabelProps={{
                              shrink: true,
                            }}
                          />
                        )}
                      />
                    )}
                    control={control}
                    rules={{
                      required: {
                        value: true,
                        message: t("appointments.stateRequired"),
                      },
                    }}
                  />
                </Grid>
                <Grid item style={{ paddingTop: 12 }}>
                  <TextField
                    onInput={(e) => {
                      e.target.value = e.target.value
                        .toString()
                        .toUpperCase()
                        .slice(0, 8);
                    }}
                    style={{ width: 300 }}
                    variant="outlined"
                    size="small"
                    id="licensePlate"
                    label={t("appointments.licPlateLabel")}
                    name="licensePlate"
                    error={!!errors.licensePlate}
                    helperText={
                      errors.licensePlate ? errors.licensePlate.message : ""
                    }
                    inputRef={register({
                      required: {
                        value: true,
                        message: t("appointments.licPlateRequired"),
                      },
                    })}
                    InputProps={{
                      startAdornment: (
                        <DriveEtaIcon
                          className="inputIco"
                          style={{ color: "#1C355E" }}
                        />
                      ),
                      autoComplete: "new-password",
                    }}
                  />
                </Grid>
              </Grid>
              <Grid
                container
                alignItems="center"
                justifyContent="center"
                direction="row"
                style={{ paddingTop: 16 }}
              >
                <Grid item style={{ paddingRight: 10 }}>
                  <SquareButton
                    type="submit"
                    size="medium"
                    variant="contained"
                    color="primary"
                  >
                    <SendIcon />
                  </SquareButton>
                </Grid>
              </Grid>
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
              <Grid container alignItems="center" direction="column">
                <Grid item style={{ paddingTop: 12 }}>
                  <Controller
                    name="vehYear"
                    render={(props) => (
                      <Autocomplete
                        {...props}
                        id="vehYear"
                        style={{ width: 300 }}
                        options={vehYearList}
                        getOptionLabel={(option) => option.label}
                        // isOptionEqualToValue={(option, value) =>
                        //   value.label === option.label
                        // }
                        onChange={(_, data) => props.onChange(data)}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            label={t("appointments.vehYearLabel")}
                            placeholder={t("appointments.vehYearPlaceholder")}
                            variant="outlined"
                            error={!!errors.vehYear}
                            helperText={
                              errors.vehYear ? errors.vehYear.message : ""
                            }
                            InputLabelProps={{
                              shrink: true,
                            }}
                          />
                        )}
                      />
                    )}
                    control={control}
                    rules={{
                      required: {
                        value: true,
                        message: t("appointments.vehYearRequired"),
                      },
                    }}
                  />
                </Grid>
                <Grid item style={{ paddingTop: 12 }}>
                  <Controller
                    name="vehMake"
                    render={(props) => (
                      <Autocomplete
                        {...props}
                        id="vehMake"
                        style={{ width: 300 }}
                        options={vehMakeList}
                        getOptionLabel={(option) => option.label}
                        // isOptionEqualToValue={(option, value) =>
                        //   value.label === option.label
                        // }
                        onChange={(_, data) => {
                          props.onChange(data);
                          setValue("vehModel", null);
                          setVehModelList([]);
                          if (data === null) {
                            setCurrentMakeId();
                          } else {
                            setCurrentMakeId(data.code);
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            label={t("appointments.vehMakeLabel")}
                            placeholder={t("appointments.vehMakePlaceholder")}
                            variant="outlined"
                            error={!!errors.vehMake}
                            helperText={
                              errors.vehMake ? errors.vehMake.message : ""
                            }
                            InputLabelProps={{
                              shrink: true,
                            }}
                          />
                        )}
                      />
                    )}
                    control={control}
                    rules={{
                      required: {
                        value: true,
                        message: t("appointments.vehMakeRequired"),
                      },
                    }}
                  />
                </Grid>
                <Grid item style={{ paddingTop: 12 }}>
                  <Controller
                    name="vehModel"
                    render={(props) => (
                      <Autocomplete
                        {...props}
                        id="vehModel"
                        style={{ width: 300 }}
                        options={vehModelList}
                        getOptionLabel={(option) =>
                          option.vehicleModelName ? option.vehicleModelName : ""
                        }
                        // isOptionEqualToValue={(option, value) =>
                        //   value.vehicleModelName === option.vehicleModelName
                        // }
                        onChange={(_, data) => props.onChange(data)}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            label={t("appointments.vehModelLabel")}
                            placeholder={t("appointments.vehModelPlaceholder")}
                            variant="outlined"
                            error={!!errors.vehModel}
                            helperText={
                              errors.vehModel ? errors.vehModel.message : ""
                            }
                            InputLabelProps={{
                              shrink: true,
                            }}
                          />
                        )}
                      />
                    )}
                    control={control}
                    rules={{
                      required: {
                        value: true,
                        message: t("appointments.vehModelRequired"),
                      },
                    }}
                  />
                </Grid>
              </Grid>
              <Grid
                container
                alignItems="center"
                justifyContent="center"
                direction="row"
                style={{ paddingTop: 16 }}
              >
                <Grid item style={{ paddingRight: 10 }}>
                  <SquareButton
                    type="submit"
                    size="medium"
                    variant="contained"
                    color="primary"
                  >
                    <SendIcon />
                  </SquareButton>
                </Grid>
              </Grid>
            </TabPanel>
            <ConfirmationDialog
              title="Vehicle Confirmation"
              displayImage={confirmImage}
              open={confirmOpen}
              setOpen={setConfirmOpen}
              onConfirm={() => onConfirm(vehInfo)}
            >
              {confirmMessage}
            </ConfirmationDialog>
          </form>
        </>
      )}
    </>
  );
};

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

NewVehicleEntry.propTypes = {
  profile: PropTypes.array.isRequired,
  vehicle: PropTypes.array,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func,
  onChange: PropTypes.func,
  setStep: PropTypes.func.isRequired,
  addVehicle: PropTypes.func.isRequired,
  updateVehicle: PropTypes.func.isRequired,
  states: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    vehicle: state.vehicle,
    states: state.states,
  };
}

const mapDispatchToProps = { addVehicle, updateVehicle };

export default connect(mapStateToProps, mapDispatchToProps)(NewVehicleEntry);
