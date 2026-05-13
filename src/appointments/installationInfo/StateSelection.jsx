import React, { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

import { LifeSafer } from "@/_helpers/BrandConstants";
import { enrolleeService } from "@/_services";
import { SquareButton, SelectionButton } from "../../_helpers/customMUI";
import { BarLoader } from "@/_components";

import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Autocomplete from "@mui/material/Autocomplete";

import SendIcon from "@mui/icons-material/Send";

import CallIcon from "@mui/icons-material/Call";
import { stateFunctions } from "../../_helpers/US-States";

const StateSelection = ({
  profile,
  submitting,
  setSubmitting,
  setStep,
  handleProfileUpdate,
  states,
  setDeviceTypeLists,
  setSelectedDeviceType,
  selectedDeviceType,
}) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const cookies = new Cookies();
  const brand = cookies.get("lsEnrollmentReferral") || LifeSafer;
  const newStateList = stateFunctions.mapStatesToList(states);
  const { t } = useTranslation();
  const [infoNeeded, setInfoNeeded] = useState(true);
  const [countyVisible, setCountyVisible] = useState(false);
  const [currentState, setCurrentState] = useState();
  const [defaultConvState, setDefaultConvState] = useState(undefined);
  const [showDefaultConvCounty, setShowDefaultConvCounty] = useState(false);
  const [countyList, setCountyList] = useState([]);
  const isMountedRef = useRef(null);
  const [selectedCounty, setSelectedCounty] = useState(null);

  const countyAlertList = [
    { regionID: 3788, county: "Allegheny" },
    { regionID: 68, county: "Archer" },
    { regionID: 68, county: "Clay" },
    { regionID: 68, county: "Cooke" },
    { regionID: 68, county: "Denton" },
    { regionID: 68, county: "Eastland" },
    { regionID: 68, county: "Erath" },
    { regionID: 68, county: "Hood" },
    { regionID: 68, county: "Jack" },
    { regionID: 68, county: "Montague" },
    { regionID: 68, county: "Montgomery" },
    { regionID: 68, county: "Palo Pinto" },
    { regionID: 68, county: "Parker" },
    { regionID: 68, county: "Stephens" },
    { regionID: 68, county: "Tarrant" },
    { regionID: 68, county: "Wise" },
    { regionID: 68, county: "Young" },
  ];

  const { errors, handleSubmit, control, setValue } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      enrollState: null,
      enrollCounty: null,
    },
  });

  const onSubmit = (data) => {
    setSubmitting(true);
    let updatedData = {
      stateOfConviction: data.enrollState.label + " State",
      countyOfConviction: data.enrollCounty.countyName,
      clientTypeID: selectedDeviceType || 1,
    };
    let newData = {
      ...profile[0],
      ...updatedData,
    };
    handleProfileUpdate(newData);
    setStep(3);
    setSubmitting(false);
  };

  useEffect(() => {
    isMountedRef.current = true;
    if (
      profile[0].convictionState !== undefined &&
      profile[0].convictionState !== null
    ) {
      let convStatesNew = states.filter(
        (x) => x.name === profile[0].convictionState
      );
      let convState = convStatesNew[0];
      let newConvState = stateFunctions.mapStatesToList(convStatesNew)[0];
      setDefaultConvState(newConvState);
      setValue("enrollState", convState);
      setValue("enrollCounty", null);
      setCountyList([]);
      setInfoNeeded(true);
      if (convState === null || convState === undefined) {
        setCountyVisible(false);
        setCurrentState();
      } else {
        if (convState.availabilityCode === "Y") {
          // setCountyVisible(true); // todo : do not set visible here. why is this here?
          setCurrentState(convState.regionID);
          setShowDefaultConvCounty(true);
        } else if (convState.availabilityCode === "M") {
          setCountyVisible(false);
          setCurrentState();
          toast.success(t("policies.callMonitech"), {
            autoClose: false,
          });
        } else if (convState.availabilityCode === "C") {
          setCountyVisible(false);
          setCurrentState();
          toast.success(
            t("help.callUsButton") +
              t(
                `brandInfo.brandPhone.${
                  countryCode === "USA" ? brand : countryCode
                }`
              ),
            {
              autoClose: false,
            }
          );
        } else {
          setCountyVisible(false);
          setCurrentState();
          toast.info(
            t("appointments.installNotAvailable.0") +
              t(`brandInfo.brandName.${brand}`) +
              t("appointments.installNotAvailable.1") +
              t(
                `brandInfo.brandPhone.${
                  countryCode === "USA" ? brand : countryCode
                }`
              ) +
              t("appointments.installNotAvailable.2"),
            {
              autoClose: false,
            }
          );
        }
      }
    } else {
      setDefaultConvState(null);
    }

    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && currentState !== undefined) {
      enrolleeService
        .getCounties(currentState, undefined, brand)
        .then((data) => {
          if (data.length > 0) {
            setCountyVisible(true);
          } else {
            setCountyVisible(false);
          }
          setCountyList(data);
          if (showDefaultConvCounty === true) {
            if (profile[0].convictionCounty !== undefined) {
              let convCounties = data.filter(
                (x) => x.countyName === profile[0].convictionCounty
              );
              setValue("enrollCounty", convCounties[0]);
              setSelectedCounty(convCounties[0]);
              setValue("enrollState", defaultConvState);
              setShowDefaultConvCounty(false);
              setInfoNeeded(false);
            }
          }
        })
        .catch((error) => {
          console.log("Loading counties failed! " + error);
        });
    }

    return () => (isMountedRef.current = false);
  }, [currentState]);

  useEffect(() => {
    if (selectedCounty) {
      enrolleeService
        .validateCode(selectedCounty?.enrollmentCode, brand)
        .then((user) => {
          if (Object.entries(user).length === 0) {
            badCall();
          } else {
            // Convert Device Types & Program Types to an array
            let updatedData = {
              DeviceTypes: user.deviceTypes.split(","),
              ProgramTypes: user.programTypes.split(","),
            };
            setDeviceTypeLists(updatedData?.DeviceTypes);
            cookies.set("lifesaferInstallApt", updatedData, {
              path: "/",
              sameSite: "strict",
            });

            if (updatedData.DeviceTypes.length === 1) {
              checkDeviceType(updatedData?.DeviceTypes[0]);
            }

            setSubmitting(false);
          }
        })
        .catch((e) => {
          console.error("eeee", e);
          badCall();
        });
    }
  }, [selectedCounty]);

  const checkDeviceType = (deviceType) => {
    let clientTypeId = 1;
    if (deviceType === "IID" || deviceType === "Interlock") {
      clientTypeId = 1;
    } else if (deviceType === "PAM" || deviceType === "Portable") {
      clientTypeId = 5;
    } else if (deviceType === "ISA" || deviceType === "Speed") {
      clientTypeId = 6;
    }

    setSelectedDeviceType(clientTypeId);
  };

  const badCall = () => {
    toast.error(t("appointments.installCodeInputInvalid"));
    setSubmitting(false);
  };

  return (
    <div>
      <form className="form" onSubmit={handleSubmit(onSubmit)}>
        <Grid container alignItems="center" direction="column">
          <Grid item style={{ paddingTop: 12 }}>
            {defaultConvState === undefined ? (
              <BarLoader></BarLoader>
            ) : (
              <Controller
                name="enrollState"
                render={(props) => (
                  <Autocomplete
                    {...props}
                    disabled={submitting}
                    id="enrollState"
                    style={{ width: 300 }}
                    options={newStateList}
                    value={defaultConvState}
                    getOptionLabel={(option) =>
                      option.label ? option.label : ""
                    }
                    onChange={(_, data) => {
                      props.onChange(data);
                      setDefaultConvState(data);
                      setValue("enrollCounty", null);
                      setCountyList([]);
                      setInfoNeeded(true);
                      if (data === null) {
                        setCountyVisible(false);
                        setCurrentState();
                      } else {
                        if (data.availabilityCode === "Y") {
                          // setCountyVisible(true); // do not set here. why is this here?
                          setCurrentState(data.regionID);
                        } else if (data.availabilityCode === "M") {
                          setCountyVisible(false);
                          setCurrentState();
                          toast.success(t("policies.callMonitech"), {
                            autoClose: false,
                          });
                        } else if (data.availabilityCode === "C") {
                          setCountyVisible(false);
                          setCurrentState();
                          toast.success(
                            t("help.callUsButton") +
                              t(
                                `brandInfo.brandPhone.${
                                  countryCode === "USA" ? brand : countryCode
                                }`
                              ),
                            {
                              autoClose: false,
                            }
                          );
                        } else {
                          setCountyVisible(false);
                          setCurrentState();
                          toast.info(
                            t("appointments.installNotAvailable.0") +
                              t(`brandInfo.brandName.${brand}`) +
                              t("appointments.installNotAvailable.1") +
                              t(
                                `brandInfo.brandPhone.${
                                  countryCode === "USA" ? brand : countryCode
                                }`
                              ) +
                              t("appointments.installNotAvailable.2"),
                            {
                              autoClose: false,
                            }
                          );
                        }
                      }
                    }}
                    isOptionEqualToValue={(option, value) =>
                      option.label === value.label
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label={t("appointments.installStateLabel")}
                        placeholder={t("appointments.installStatePlaceholder")}
                        variant="outlined"
                        disabled={submitting}
                        error={!!errors.enrollState}
                        helperText={
                          errors.enrollState ? errors.enrollState.message : ""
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
            )}
          </Grid>
          {brand !== LifeSafer && currentState === undefined && (
            <Grid
              item
              style={{
                width: "300px",
                textAlign: "center",
                margin: "15px",
              }}
            >
              <Typography>{t("appointments.cantFindState")}</Typography>

              <SelectionButton
                href={t(
                  `brandInfo.brandPhoneHref.${
                    countryCode === "USA" ? brand : countryCode
                  }`
                )}
                startIcon={<CallIcon />}
              >
                {t(
                  `brandInfo.brandPhone.${
                    countryCode === "USA" ? brand : countryCode
                  }`
                )}
              </SelectionButton>
            </Grid>
          )}

          {countyVisible === true ? (
            countyList.length === 0 ? (
              <Grid container direction="row" justifyContent="center">
                <div style={{ marginTop: 40, marginBottom: 40 }}>
                  <BarLoader />
                </div>
              </Grid>
            ) : (
              <Controller
                name="enrollCounty"
                render={(props) => (
                  <Autocomplete
                    {...props}
                    disabled={submitting}
                    id="enrollCounty"
                    style={{ width: 300 }}
                    options={countyList}
                    getOptionLabel={(option) =>
                      option.countyName ? option.countyName : ""
                    }
                    isOptionEqualToValue={(option, value) => {
                      if (
                        option !== undefined &&
                        option !== null &&
                        value !== null &&
                        value !== undefined
                      )
                        return value.regionID === option.regionID;
                    }}
                    onChange={(_, data) => {
                      props.onChange(data);
                      setSelectedCounty(data);
                      if (data !== null) {
                        let stateCounties = countyAlertList.filter((x) => {
                          return x.regionID === currentState;
                        });
                        let stateCoList = stateCounties.map((x) => x.county);
                        let countyAlert = stateCoList.filter((x) =>
                          data.countyName.includes(x)
                        );

                        if (countyAlert.length === 0) {
                          setInfoNeeded(false);
                        } else {
                          setInfoNeeded(true);
                          toast.info(t("policies.countyQuestionable"), {
                            autoClose: false,
                          });
                        }
                      } else setInfoNeeded(true);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        margin="normal"
                        size="small"
                        label={t("appointments.installCountyLabel")}
                        placeholder={t("appointments.installCountyPlaceholder")}
                        variant="outlined"
                        disabled={submitting}
                        error={!!errors.enrollCounty}
                        helperText={
                          errors.enrollCounty ? errors.enrollCounty.message : ""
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
                    message: t("appointments.countyRequired"),
                  },
                }}
              />
            )
          ) : (
            <div></div>
          )}
        </Grid>
        <Grid
          container
          alignItems="center"
          justifyContent="center"
          direction="row"
          style={{ paddingTop: 12 }}
        >
          <Grid item style={{ paddingRight: 10 }}>
            <SquareButton
              type="submit"
              size="medium"
              variant="contained"
              color="primary"
              disabled={infoNeeded || submitting}
            >
              <SendIcon />
            </SquareButton>
          </Grid>
        </Grid>
      </form>
    </div>
  );
};

StateSelection.propTypes = {
  profile: PropTypes.array.isRequired,
  onChange: PropTypes.func,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func.isRequired,
  setStep: PropTypes.func.isRequired,
  handleProfileUpdate: PropTypes.func.isRequired,
  states: PropTypes.array.isRequired,
  setSelectedDeviceType: PropTypes.func,
  setDeviceTypeLists: PropTypes.func,
  selectedDeviceType: PropTypes.oneOfType([PropTypes.number,PropTypes.string]),
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    states: state.states,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(StateSelection);
