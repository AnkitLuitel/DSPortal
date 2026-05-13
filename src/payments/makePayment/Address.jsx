import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Button, TextField, Grid, useMediaQuery } from "@mui/material";

import HomeIcon from "@mui/icons-material/Home";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { usePlacesWidget } from "react-google-autocomplete";
import { makeStyles, useTheme } from "@mui/styles";

import { stateFunctions } from "../../_helpers/US-States";
import { TimeLoader } from "../../_components/loaders/TimeLoader";
import { LifeSafer } from "../../_helpers/BrandConstants";
import { getStates } from "../../_api/dataListApi";

const useStyles = makeStyles((theme) => ({
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e", paddingRight: "5px" },
}));

const Address = ({
  updateUserInfo,
  setSelectVerify,
  selectVerify,
  profile,
  setShipping,
  userInfo,
}) => {
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isSmall = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const [showSpinner, setShowSpinner] = useState(false);
  const [address1, setAddress1] = useState("");
  const [city, setCity] = useState("");
  const [county, setCounty] = useState("");
  const [state, setState] = useState("");
  const [stateList, setStateList] = useState(null);
  const [addrLine1Error, setAddrLine1Error] = useState(true);
  const [addrLine1ErrorMessage, setAddrLine1ErrorMessage] =
    useState("Required");
  const [googleValid, setGoogleValid] = useState(false);
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const googleCountryCode = countryCode === "USA" ? "us" : "au";
  const postalCodeLength = countryCode === "USA" ? 5 : 4;
  const { ref: materialRef } = usePlacesWidget({
    apiKey: process.env.REACT_APP_GOOGLE_KEY,
    onPlaceSelected: (place) => updateInputBoxes(place),
    options: {
      types: ["geocode"],
      componentRestrictions: { country: googleCountryCode },
    },
    inputAutocompleteValue: "address1",
  });
  const updateInputBoxes = (data) => {
    let address = data["address_components"].reduce((pre, cur) => {
      if (cur.types.indexOf("postal_code") !== -1) {
        return { ...pre, zip: cur.long_name };
      }
      if (cur.types.indexOf("country") !== -1) {
        return { ...pre, country: cur.long_name };
      }
      if (cur.types.indexOf("administrative_area_level_1") !== -1) {
        return { ...pre, state: cur.long_name };
      }
      if (cur.types.indexOf("administrative_area_level_2") !== -1) {
        return { ...pre, county: cur.long_name };
      }
      if (cur.types.indexOf("locality") !== -1) {
        return { ...pre, city: cur.long_name };
      }
      if (cur.types.indexOf("neighborhood") !== -1) {
        return { ...pre, city: cur.long_name };
      }
      if (cur.types.indexOf("street_number") !== -1) {
        return { ...pre, address: cur.long_name };
      }
      if (cur.types.indexOf("route") !== -1) {
        return { ...pre, street: cur.long_name };
      }
      return pre;
    }, {});
    setGoogleValid(true);

    const streetAddress = data.formatted_address.split(",")[0];
    if (address.county === undefined) address.county = address.city;
    setAddress1(streetAddress);
    setValue("address1", streetAddress);
    setValue("zip", address.zip);
    setValue(
      "cityCountyState",
      `${address.city}, ${address.county}, ${address.state}`
    );
    setCity(address.city);
    setCounty(address.county);
    setState(address.state);
    setAddrLine1ErrorMessage("None");
    setAddrLine1Error(false);
    trigger("cityCountyState");
  };
  const { register, errors, handleSubmit, setValue, trigger } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const { t } = useTranslation();
  const classes = useStyles();

  const submitAddress = (data) => {
    // 1. Do we have an Address?
    if (data.address1.length > 0) {
      // 2. Do we have a City, County, State?
      if (googleValid) {
        setShowSpinner(true);

        let addressInformation = {
          homeAddress1: data.address1,
          homeAddress2: data.address2,
          city: city,
          county: county,
          state:
            state.length > 2
              ? stateFunctions.getStateShortName(state, stateList)
              : state,
          zip: data.zip,
        };
        updateUserInfo(addressInformation);
        setShowSpinner(false);
        if (selectVerify) {
          setSelectVerify(false);
          setShipping("standard_shipping");
        } else {
          setSelectVerify(true);
        }
      } else {
        setAddrLine1Error(true);
        setAddrLine1ErrorMessage("Directions");
      }
    } else {
      setAddrLine1Error(true);
      setAddrLine1ErrorMessage("Required");
    }
  };

  const isEmpty = (obj) =>
    Object.keys(obj).length === 0 && obj.constructor === Object;

  let countryId = countryCode === "USA" ? 1 : 4;

  useEffect(() => {
    register("address1", { required: true });

    if (!isEmpty(userInfo)) {
      setAddress1(userInfo.homeAddress1);
      setCity(userInfo.city);
      setCounty(userInfo.county);
      setState(userInfo.state);
      setAddrLine1Error(false);
      setAddrLine1ErrorMessage(false);
      setGoogleValid(true);
      setValue("address1", userInfo.homeAddress1);
      setValue("zip", userInfo.zip);
      setValue(
        "cityCountyState",
        `${userInfo.city}, ${userInfo.county ? userInfo.county + " , " : ""}${
          userInfo.state
        }`
      );

      trigger("cityCountyState");
      return;
    }

    if (profile !== undefined && profile[0] !== undefined) {
      setAddress1(profile[0].homeAddr1);
      setCity(profile[0].city);
      setCounty(profile[0].county);
      setState(profile[0].state);
      setAddrLine1Error(false);
      setAddrLine1ErrorMessage(false);
      setGoogleValid(true);
      setValue("address1", profile[0].homeAddr1);
      setValue("zip", profile[0].zip);
      setValue(
        "cityCountyState",
        `${profile[0].city}, ${
          profile[0].county ? profile[0].county + " , " : ""
        }${profile[0].state}`
      );

      trigger("cityCountyState");
    }

    getStates({
      PortalId: 2,
      CountryId: countryId,
      BrandIdentifier: LifeSafer,
      IncludeTest: false,
    })
      .then((stateList) => {
        setStateList(stateList);
      })
      .catch((error) => console.error("error getting state list.", error));
  }, []);

  return (
    <form
      onSubmit={handleSubmit(submitAddress)}
      style={{
        marginTop: isXtraSmall ? 0 : 8,
        width: selectVerify ? "200px" : "100%",
      }}
    >
      <TextField
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        required
        label={t("registration.homeAddressLine1")}
        autoFocus
        placeholder={t("registration.homeAddressPlaceHolder")}
        name="address1"
        value={address1}
        onChange={(event) => {
          if (event.target.value.length > 0 && googleValid === true) {
            setAddrLine1Error(false);
            setAddrLine1ErrorMessage("None");
          } else {
            setAddrLine1Error(true);
            setAddrLine1ErrorMessage(
              googleValid === true ? "Required" : "Directions"
            );
          }
          const val = event.target.value;
          setValue("address1", val);
          setAddress1(val);
        }}
        onKeyDown={() => {
          setGoogleValid(false);
        }}
        disabled={selectVerify}
        error={addrLine1Error}
        helperText={
          addrLine1ErrorMessage === "Required"
            ? t("registration.addressRequired")
            : addrLine1ErrorMessage === "Directions"
            ? t("registration.addressDirections")
            : ""
        }
        inputRef={materialRef}
        InputProps={{
          startAdornment: <HomeIcon className={classes.inputIco} />,
        }}
        sx={{
          ".MuiInputBase-root": {
            height: isXtraSmall ? "30px" : isSmall ? "40px" : "50px",
            fontSize: isXtraSmall ? "14px" : isSmall ? "16px" : "20px",
          },
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        disabled={selectVerify}
        label={t("registration.homeAddressLine2")}
        name="address2"
        inputRef={register({})}
        InputProps={{
          startAdornment: <HomeIcon className={classes.inputIco} />,
        }}
        onKeyDown={() => {
          setGoogleValid(false);
        }}
        sx={{
          ".MuiInputBase-root": {
            height: isXtraSmall ? "30px" : isSmall ? "40px" : "50px",
            fontSize: isXtraSmall ? "14px" : isSmall ? "16px" : "20px",
          },
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        required
        label={t("registration.homeCityCountyState")}
        name="cityCountyState"
        placeholder={t("registration.homeCityCountyStatePlaceHolder")}
        error={!!errors.cityCountyState}
        helperText={
          errors.cityCountyState ? errors.cityCountyState.message : ""
        }
        inputRef={register({
          required: {
            value: true,
            message: t("registration.stateRequired"),
          },
        })}
        InputProps={{
          startAdornment: <HomeIcon className={classes.inputIco} />,
          readOnly: true,
          className: "Mui-disabled",
        }}
        sx={{
          ".MuiInputBase-root": {
            height: isXtraSmall ? "30px" : isSmall ? "40px" : "50px",
            fontSize: isXtraSmall ? "14px" : isSmall ? "16px" : "20px",
          },
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        required
        label={
          countryCode === "USA"
            ? t("registration.homeZip")
            : t("registration.ausHomeZip")
        }
        name="zip"
        disabled={selectVerify}
        error={!!errors.zip}
        helperText={errors.zip ? errors.zip.message : ""}
        inputRef={register({
          required: {
            value: true,
            message:
              countryCode === "USA"
                ? t("registration.zipRequired")
                : t("registration.ausZipRequired"),
          },
          validate: (value) => {
            if (value.replace(/\D/g, "").length >= postalCodeLength) {
              return true;
            } else {
              return countryCode === "USA"
                ? t("registration.zipValid")
                : t("registration.ausZipValid");
            }
          },
        })}
        InputProps={{
          startAdornment: <HomeIcon className={classes.inputIco} />,
        }}
        sx={{
          ".MuiInputBase-root": {
            height: isXtraSmall ? "30px" : isSmall ? "40px" : "50px",
            fontSize: isXtraSmall ? "14px" : isSmall ? "16px" : "20px",
          },
        }}
      />
      <Grid
        container
        direction="column"
        alignContent="center"
        alignItems="center"
      >
        {showSpinner ? (
          <Grid item style={{ padding: 15, margin: 15 }}>
            <TimeLoader />
          </Grid>
        ) : (
          <Grid
            item
            style={{
              paddingTop: isXtraSmall || isSmall ? 0 : 10,
              marginTop: isXtraSmall || isSmall ? 0 : 10,
              paddingBottom: isXtraSmall || isSmall ? 0 : 20,
            }}
          >
            <Button
              variant="contained"
              color="primary"
              type="submit"
              style={{
                maxWidth: isXtraSmall ? 90 : 120,
                background: selectVerify ? "#cf4b5a" : "#1c3659",
                height: isXtraSmall ? 30 : 40,
                fontSize: isXtraSmall ? "12px" : isSmall ? "14px" : "16px",
              }}
            >
              {selectVerify ? t("payments.cancel") : t("payments.select")}
            </Button>
          </Grid>
        )}
      </Grid>
    </form>
  );
};

Address.propTypes = {
  updateUserInfo: PropTypes.func,
  setSelectVerify: PropTypes.func,
  setShipping: PropTypes.func,
  selectVerify: PropTypes.bool.isRequired,
  profile: PropTypes.array,
  userInfo: PropTypes.object,
};

export default Address;
