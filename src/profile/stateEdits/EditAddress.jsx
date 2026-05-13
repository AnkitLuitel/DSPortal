import React, { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";
import { stateFunctions } from "../../_helpers/US-States";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import HomeIcon from "@mui/icons-material/Home";
import { connect } from "react-redux";
import CheckIcon from "@mui/icons-material/Check";
// import { usePlacesWidget } from "react-google-autocomplete";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import { GreenCheckbox } from "../../_helpers/customMUI";
import GooglePlaceAutocomplete from "@/_components/GooglePlaceAutocomplete";
import { utilities } from "@/_helpers";

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

const EditAddress = ({
  profile,
  saveUpdates,
  submitting,
  initialProfile,
  states,
  countries,
  regionsList,
  setRegionId,
  regionId,
  countryData,
  setRegionsList,
  setSelectedStateRegionId,
  countyList,
  setCountyList,
  selectedStateRegionId,
  setIsLoadedNewzealandApi,
  isLoadedNewzealandApi,
}) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const classes = useStyles();
  const { t } = useTranslation();
  const [address1, setAddress1] = useState(profile[0].homeAddr1 ?? "");
  const isMountedRef = useRef(null);
  const [isChecked, setIsChecked] = useState(false);
  const [autoCompleteData, setAutoCompleteData] = useState(false);
  const [autoCompleteStateData, setAutoCompleteStateData] = useState(false);
  // const googleCountryCode = countryCode === "USA" ? "us" : ["au", "nzl"];
  const [fillAddressData, setFillAddressData] = useState(null);
  const [isInitialLoadCountry, setIsInitialLoadCountry] = useState(false);
  const [isInitialLoadState, setIsInitialLoadState] = useState(false);
  const [isInitialLoadCounty, setIsInitialLoadCounty] = useState(false);
  const {
    register,
    errors,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    reset,
    getValues,
    watch,
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      homeAddr1: profile[0].homeAddr1,
      homeAddr2: profile[0].homeAddr2,
      city: profile[0].city,
      county: null,
      country: null,
      oldState: {
        abbrev: profile[0].state,
        label: stateFunctions?.getStateNameFromShortName(
          profile[0].state,
          states,
        ),
      },
      addressState: null,
      zip: profile[0].zip,
    },
  });
  const selectedCountry = watch("country");

  // maybe used later
  // const { ref: materialRef } = usePlacesWidget({
  //   apiKey: process.env.REACT_APP_GOOGLE_KEY,
  //   onPlaceSelected: (place) => updateInputBoxes(place),
  //   options: {
  //     types: ["geocode"],
  //     componentRestrictions: {
  //       country: googleCountryCode === "us" ? ["US"] : googleCountryCode,
  //     },
  //   },
  //   inputAutocompleteValue: "address1",
  // });
  // const updateInputBoxes = (data) => {
  //   // Used For Future
  //   // let address = data["address_components"].reduce((pre, cur) => {
  //   // if (cur.types.indexOf("postal_code") !== -1) {
  //   //   return { ...pre, zip: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("country") !== -1) {
  //   //   return { ...pre, country: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("administrative_area_level_1") !== -1) {
  //   //   return { ...pre, state: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("administrative_area_level_2") !== -1) {
  //   //   return { ...pre, county: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("locality") !== -1) {
  //   //   return { ...pre, city: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("neighborhood") !== -1) {
  //   //   return { ...pre, city: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("street_number") !== -1) {
  //   //   return { ...pre, address: cur.long_name };
  //   // }
  //   // if (cur.types.indexOf("route") !== -1) {
  //   //   return { ...pre, street: cur.long_name };
  //   // }
  //   // return pre;
  //   let address = data.formatted_address;
  //   let cityIndex = data.address_components.findIndex((x) =>
  //     x.types.find((e) => e === "locality")
  //   );
  //   let countyIndex = data.address_components.findIndex((x) =>
  //     x.types.find((e) => e === "administrative_area_level_2")
  //   );
  //   let stateIndex = data.address_components.findIndex((x) =>
  //     x.types.find((e) => e === "administrative_area_level_1")
  //   );
  //   let zipIndex = data.address_components.findIndex((x) =>
  //     x.types.find((e) => e === "postal_code")
  //   );
  //   let countryIndex = data.address_components.findIndex((x) =>
  //     x.types.find((e) => e === "country")
  //   );

  //   let derivedCity =
  //     cityIndex === -1 ? "" : data.address_components[cityIndex].long_name;
  //   let derivedCounty =
  //     countyIndex === -1 && cityIndex === -1
  //       ? ""
  //       : data.address_components[countyIndex === -1 ? cityIndex : countyIndex]
  //           .long_name;
  //   let derivedState =
  //     stateIndex === -1 ? "" : data.address_components[stateIndex].short_name;
  //   let derivedCountry =
  //     countryIndex === -1
  //       ? "USA"
  //       : data.address_components[countryIndex].short_name;
  //   let derivedZip =
  //     zipIndex === -1 ? "" : data.address_components[zipIndex].short_name;

  //   let updatedData = {
  //     homeAddr1: address?.split(",")[0],
  //     city: derivedCity,
  //     county: derivedCounty,
  //     state: derivedState,
  //     country: derivedCountry === "CA" ? "CAN" : derivedCountry,
  //     zip: derivedZip,
  //   };
  //   setFillAddressData(updatedData);

  //   if (derivedZip !== "" || derivedZip !== null || derivedZip !== undefined) {
  //     setValue("zip", derivedZip);
  //     clearErrors("zip");
  //   } else {
  //     setValue("zip", null);
  //   }
  //   if (
  //     derivedCity !== "" ||
  //     derivedCity !== null ||
  //     derivedCity !== undefined
  //   ) {
  //     setValue("city", derivedCity);
  //     clearErrors("city");
  //   } else {
  //     setValue("city", null);
  //   }

  //   const streetAddress = address?.split(",")[0];
  //   setAddress1(streetAddress);
  //   if (address.substr(address.substr(0, address.indexOf(",")))) {
  //     setAutoCompleteData(true);
  //   }
  // };

  const updateInputBoxes = (data) => {
    // Used For Future
    // let address = data["address_components"].reduce((pre, cur) => {
    // if (cur.types.indexOf("postal_code") !== -1) {
    //   return { ...pre, zip: cur.long_name };
    // }
    // if (cur.types.indexOf("country") !== -1) {
    //   return { ...pre, country: cur.long_name };
    // }
    // if (cur.types.indexOf("administrative_area_level_1") !== -1) {
    //   return { ...pre, state: cur.long_name };
    // }
    // if (cur.types.indexOf("administrative_area_level_2") !== -1) {
    //   return { ...pre, county: cur.long_name };
    // }
    // if (cur.types.indexOf("locality") !== -1) {
    //   return { ...pre, city: cur.long_name };
    // }
    // if (cur.types.indexOf("neighborhood") !== -1) {
    //   return { ...pre, city: cur.long_name };
    // }
    // if (cur.types.indexOf("street_number") !== -1) {
    //   return { ...pre, address: cur.long_name };
    // }
    // if (cur.types.indexOf("route") !== -1) {
    //   return { ...pre, street: cur.long_name };
    // }
    // return pre;
    let address = data.formatted_address;
    const addressComponents = utilities.normalizeAddressComponents(
      data.address_components,
    );
    let cityIndex = addressComponents.findIndex((x) =>
      x.types.find((e) => e === "locality"),
    );
    let countyIndex = addressComponents.findIndex((x) =>
      x.types.find((e) => e === "administrative_area_level_2"),
    );
    let stateIndex = addressComponents.findIndex((x) =>
      x.types.find((e) => e === "administrative_area_level_1"),
    );
    let zipIndex = addressComponents.findIndex((x) =>
      x.types.find((e) => e === "postal_code"),
    );
    let countryIndex = addressComponents.findIndex((x) =>
      x.types.find((e) => e === "country"),
    );
    let derivedCity =
      cityIndex === -1 ? "" : addressComponents[cityIndex].long_name;
    let derivedCounty =
      countyIndex === -1 && cityIndex === -1
        ? ""
        : addressComponents[countyIndex === -1 ? cityIndex : countyIndex]
            .long_name;
    let derivedState =
      stateIndex === -1 ? "" : addressComponents[stateIndex].short_name;
    let derivedCountry =
      countryIndex === -1 ? "USA" : addressComponents[countryIndex].short_name;
    let derivedZip =
      zipIndex === -1 ? "" : addressComponents[zipIndex].short_name;

    let updatedData = {
      homeAddr1: address?.split(",")[0],
      city: derivedCity,
      county: derivedCounty,
      state: derivedState,
      country: derivedCountry === "CA" ? "CAN" : derivedCountry,
      zip: derivedZip,
    };
    setFillAddressData(updatedData);

    if (derivedZip !== "" || derivedZip !== null || derivedZip !== undefined) {
      setValue("zip", derivedZip);
      clearErrors("zip");
    } else {
      setValue("zip", null);
    }
    if (
      derivedCity !== "" ||
      derivedCity !== null ||
      derivedCity !== undefined
    ) {
      setValue("city", derivedCity);
      clearErrors("city");
    } else {
      setValue("city", null);
    }

    const streetAddress = address?.split(",")[0];
    setAddress1(streetAddress);
    if (address.substr(address.substr(0, address.indexOf(",")))) {
      setAutoCompleteData(true);
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    if (isMountedRef.current && fillAddressData && !fillAddressData?.state) {
      setValue("addressState", null);
      setSelectedStateRegionId(null);
      setCountyList([]);
      setValue("county", null);
      setAutoCompleteStateData(false);
    } else if (fillAddressData && !fillAddressData?.county) {
      setValue("county", null);
    } else if (fillAddressData) {
      setAutoCompleteStateData(true);
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [fillAddressData]);

  const findState = (shortName) => {
    let retState = "";
    if (regionsList?.length > 0) {
      let stateInfo = regionsList?.filter(
        (x) =>
          x.shortName === shortName ||
          x.name === shortName?.substring(0, shortName.length - 7) ||
          x.name === shortName,
      );
      if (stateInfo?.length > 0) {
        if (stateInfo[0]?.regionID) {
          retState = stateInfo[0];
        }
      }
    }
    return retState;
  };

  const findCounty = (Description) => {
    let retCounty = null;
    if (countyList?.length > 0) {
      let countyInfo = countyList?.filter((x) => x.description === Description);
      if (countyInfo?.length > 0) {
        retCounty = countyInfo[0];
      }
    }
    return retCounty;
  };

  const selectedCountryCode =
    selectedCountry?.code || countryData?.code || profile[0]?.country || countryCode;
  const usesZipTerminology = selectedCountryCode === "USA";
  const zipLabel = usesZipTerminology ? t("profile.zip") : t("profile.ausZip");
  const zipRequiredMessage = usesZipTerminology
    ? t("profile.zipRequired")
    : t("profile.ausZipRequired");
  const zipInvalidMessage = usesZipTerminology
    ? t("profile.zipInvalid")
    : t("profile.ausZipInvalid");

  const validateZip = (value) => {
    const zipValue = value?.trim();

    if (!zipValue) {
      return true;
    }

    if (selectedCountryCode === "USA" && /^[0-9]{5}$/.test(zipValue)) {
      return true;
    }

    if (
      (selectedCountryCode === "AU" || selectedCountryCode === "AUS" || selectedCountryCode === "NZL") &&
      /^[0-9]{4}$/.test(zipValue)
    ) {
      return true;
    }

    if (selectedCountryCode === "KOR" && /^[0-9]{5}$/.test(zipValue)) {
      return true;
    }

    if (selectedCountryCode === "EU" && /^[a-zA-Z0-9\s-]{1,10}$/.test(zipValue)) {
      return true;
    }

    return zipInvalidMessage;
  };

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      isLoadedNewzealandApi &&
      regionsList !== undefined &&
      regionsList != null &&
      regionsList?.length > 0
    ) {
      setValue("addressState", regionsList[0]);
      setSelectedStateRegionId(regionsList[0]?.regionID);
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [isLoadedNewzealandApi, regionsList]);

  useEffect(
    () => {
      isMountedRef.current = true;
      if (
        isMountedRef.current &&
        countryData !== undefined &&
        countryData != null
      ) {
        if (!fillAddressData && !isInitialLoadCountry) {
          if (countryData) {
            setIsInitialLoadCountry(true);
            setValue("country", countryData);
            setRegionId(countryData?.regionId);
          } else {
            setValue("country", null);
            setRegionId();
          }
        } else if (fillAddressData && fillAddressData?.country) {
          const countryFillData = stateFunctions.findCountryNameCode(
            fillAddressData?.country,
            countries,
          );
          if (countryFillData?.code === "NZL") {
            setRegionId(countryFillData?.regionId);
            setIsLoadedNewzealandApi(true);
          }
          setValue("country", countryFillData);
          clearErrors("country");
          setRegionId(countryFillData?.regionId);
          // setSelectedStateRegionId(countryFillData?.regionId);
        }
      }
      return () => {
        isMountedRef.current = false;
      };
    },
    [countryData, fillAddressData, profile[0]],
    selectedStateRegionId,
  );

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      regionsList !== undefined &&
      regionsList != null &&
      regionsList?.length > 0
    ) {
      if (!fillAddressData && !isInitialLoadState) {
        if (profile[0]?.state) {
          const regionData = findState(profile[0]?.state);
          if (regionData && regionData.regionID) {
            setIsInitialLoadState(true);
            setValue("addressState", regionData);
            setSelectedStateRegionId(regionData?.regionID);
          } else {
            setValue("addressState", null);
            setSelectedStateRegionId(null);
          }
        }
      } else if (fillAddressData && fillAddressData?.state) {
        const stateData = findState(fillAddressData?.state);
        if (
          stateData !== null &&
          stateData !== undefined &&
          stateData?.regionID
        ) {
          setValue("addressState", stateData);
          clearErrors("addressState");
          setSelectedStateRegionId(stateData?.regionID);
        } else {
          if (!isLoadedNewzealandApi) {
            setSelectedStateRegionId(null);
          }
        }
      }
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [regionId, regionsList, fillAddressData, profile[0]]);

  useEffect(() => {
    isMountedRef.current = true;
    if (
      isMountedRef.current &&
      countyList !== undefined &&
      countyList != null &&
      profile[0] &&
      countyList?.length > 0
    ) {
      if (!fillAddressData && !isInitialLoadCounty) {
        if (profile[0]?.county) {
          setIsInitialLoadCounty(true);
          const countyData = findCounty(profile[0]?.county);
          if (countyData && countyData?.description) {
            setValue("county", countyData);
          } else {
            setValue("county", null);
          }
        }
      } else if (fillAddressData && fillAddressData.county) {
        const countyData = findCounty(fillAddressData.county);
        if (countyData && countyData?.description) {
          setValue("county", countyData);
          clearErrors("county");
        } else {
          setValue("county", null);
        }
      }
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [countyList, fillAddressData, profile[0], regionId]);

  const onSubmit = (data) => {
    let addressInformation = {
      homeAddr1: address1 ? address1 : data.homeAddr1,
      homeAddr2: data.homeAddr2 || "",
      city: data.city || null,
      country: data.country?.code || null,
      county: data.county?.description || null,
      state: data.addressState?.shortName || null,
      zip: data.zip || null,
    };

    let updatedData = {
      ...addressInformation,
      dlState: profile[0].dlState
        ? profile[0].dlState
        : data.addressState?.shortName,
    };
    let newData = {
      ...initialProfile,
      ...updatedData,
    };
    saveUpdates(newData);
  };

  const handleCheckboxChange = (event) => {
    setIsChecked(event.target.checked);
    if (event.target.checked === true) {
      setAutoCompleteData(false);
      setAutoCompleteStateData(false);
    }
    setValue("city", null);
    setValue("addressState", null);
    setValue("zip", null);
    setValue("county", null);
    setValue("country", null);
    setSelectedStateRegionId(null);
    setCountyList([]);
    setRegionsList([]);
    setRegionId(null);
    setFillAddressData(null);
    setIsLoadedNewzealandApi(false);
    reset({
      city: null,
      county: null,
      addressState: null,
      homeAddr1: null,
      homeAddr2: null,
      zip: null,
    });
    setAddress1("");
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      {/* <TextField
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        id="homeAddr1"
        label={t("registration.homeAddressLine1")}
        autoFocus
        placeholder={t("registration.homeAddressPlaceHolder")}
        name="homeAddr1"
        value={address1}
        onChange={(event) => {
          setAddress1(event.target.value);
          clearErrors("homeAddr1");
        }}
        error={!!errors.homeAddr1}
        helperText={errors.homeAddr1 ? errors.homeAddr1.message : ""}
        inputRef={materialRef}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <HomeIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      /> */}

      {/* <GooglePlaceAutocomplete
        name="homeAddr1"
        control={control}
        label={t("registration.homeAddressLine1")}
        startIcon={HomeIcon}
        countryCodes={countryCode}
        onPlaceSelected={updateInputBoxes}
        defaultValue={getValues("homeAddr1") || profile[0]?.HomeAddr1}
        // value={address1}
        errors={errors}
        // required={true}
      /> */}

      <GooglePlaceAutocomplete
        name="homeAddr1"
        control={control}
        rules={{
          required: {
            value: true,
            message: t("registration.addressRequired"),
          },
        }}
        label={t("registration.homeAddressLine1")}
        startIcon={HomeIcon}
        size="small"
        startIconClassName={classes.inputIco}
        countryCodes={countryCode === "USA" ? "US" : countryCode}
        onPlaceSelected={updateInputBoxes}
        defaultValue={getValues("homeAddr1") || profile[0]?.HomeAddr1}
        errors={errors}
        // value={address1}
        manualMode={isChecked}
        placeholder={t("registration.homeAddressPlaceHolder")}
        // manualMode={isChecked}
        onChange={(value) =>
          setValue("homeAddr1", value, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      />

      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="homeAddr2"
        label={t("profile.addrLine2")}
        name="homeAddr2"
        disabled={submitting}
        error={!!errors.homeAddr2}
        helperText={errors.homeAddr2 ? errors.homeAddr2.message : ""}
        inputRef={register({
          minLength: 0,
        })}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <HomeIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="city"
        label={t("profile.city")}
        name="city"
        disabled={submitting}
        error={!!errors.city}
        helperText={errors.city ? errors.city.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.cityRequired") },
        })}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <HomeIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />
      <Controller
        name="country"
        render={(props) => (
          <Autocomplete
            {...props}
            id="country"
            options={countries?.filter((x) => x?.description !== "Canada")}
            getOptionLabel={(option) => option?.description || ""}
            isOptionEqualToValue={(option, value) =>
              value?.code == option?.code
            }
            disabled={autoCompleteData}
            onChange={(_, data) => {
              props.onChange(data);
              setValue("addressState", null);
              setValue("county", null);
              setCountyList([]);
              setRegionsList([]);
              setSelectedStateRegionId(null);
              if (data === null) {
                setRegionId();
              } else {
                setRegionId(data.regionId);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("profile.country")}
                size="small"
                margin="normal"
                fullWidth
                variant="outlined"
                error={!!errors.country}
                helperText={errors.country ? errors.country.message : ""}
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
            message: t("profile.countryRequired"),
          },
        }}
      />

      <Controller
        name="addressState"
        render={(props) => (
          <Autocomplete
            {...props}
            id="addressState"
            options={regionsList?.length > 0 ? regionsList : []}
            getOptionLabel={(option) => option?.name}
            isOptionEqualToValue={(option, value) =>
              value?.shortName === option?.shortName
            }
            disabled={submitting || autoCompleteStateData}
            onChange={(_, data) => {
              props.onChange(data);
              setValue("county", null);
              setCountyList([]);
              if (data === null) {
                setSelectedStateRegionId();
              } else {
                setSelectedStateRegionId(data?.regionID);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                margin="normal"
                size="small"
                label={t("profile.state")}
                placeholder={t("profile.stateSelect")}
                InputLabelProps={{ shrink: true }}
                error={!!errors.addressState}
                helperText={
                  errors.addressState ? errors.addressState.message : ""
                }
              />
            )}
          />
        )}
        control={control}
        rules={{
          required: { value: true, message: t("profile.stateRequired") },
        }}
      />

      <Controller
        name="county"
        render={(props) => (
          <Autocomplete
            {...props}
            id="county"
            options={countyList?.length > 0 ? countyList : []}
            getOptionLabel={(option) => option?.description || ""}
            isOptionEqualToValue={(option, value) =>
              value?.description == option?.description
            }
            disabled={submitting}
            onChange={(_, data) => props.onChange(data)}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("registration.homeCounty")}
                placeholder={t("profile.countySelect")}
                size="small"
                margin="normal"
                fullWidth
                variant="outlined"
                error={!!errors.county}
                helperText={errors.county ? errors.county.message : ""}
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

      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="zip"
        label={zipLabel}
        name="zip"
        disabled={submitting}
        error={!!errors.zip}
        helperText={errors.zip ? errors.zip.message : ""}
        inputRef={register({
          required: {
            value: true,
            message: zipRequiredMessage,
          },
          validate: validateZip,
        })}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <HomeIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />

      <Grid
        container
        sx={{
          display: "flex",
          justifyContent: "left",
          alignItems: "left",
        }}
      >
        <FormGroup>
          <FormControlLabel
            control={
              <GreenCheckbox
                checked={isChecked}
                onChange={handleCheckboxChange}
              />
            }
            label={t("profile.manualUpdate")}
          />
        </FormGroup>
      </Grid>

      <Grid
        container
        alignItems="center"
        justifyContent="center"
        direction="column"
      >
        <Grid item>
          {submitting === false ? (
            <Button
              type="submit"
              size="small"
              variant="contained"
              color="primary"
              disabled={submitting}
              className={classes.submit}
              style={{ height: 35 }}
              startIcon={<CheckIcon />}
            >
              {t("profile.update")}
            </Button>
          ) : (
            <SaveLoader />
          )}
        </Grid>
      </Grid>
    </form>
  );
};

EditAddress.propTypes = {
  profile: PropTypes.array.isRequired,
  countries: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  setRegionId: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  onChange: PropTypes.func,
  initialProfile: PropTypes.object.isRequired,
  states: PropTypes.array.isRequired,
  regionsList: PropTypes.array,
  regionId: PropTypes.number,
  countryData: PropTypes.object,
  setRegionsList: PropTypes.func,
  setSelectedStateRegionId: PropTypes.func,
  countyList: PropTypes.array,
  setCountyList: PropTypes.func,
  selectedStateRegionId: PropTypes.number,
  setIsLoadedNewzealandApi: PropTypes.func,
  isLoadedNewzealandApi: PropTypes.bool,
};
function mapStateToProps(state) {
  return { states: state.states };
}
const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(EditAddress);
