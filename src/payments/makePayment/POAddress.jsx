import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { connect } from "react-redux";
import { Button, TextField, Grid, useMediaQuery } from "@mui/material";

import { useForm, Controller } from "react-hook-form";
import HomeIcon from "@mui/icons-material/Home";
import Autocomplete from "@mui/material/Autocomplete";
import { makeStyles, useTheme } from "@mui/styles";

import { stateFunctions } from "../../_helpers/US-States";
import { TimeLoader } from "../../_components/loaders/TimeLoader";

const useStyles = makeStyles((theme) => ({
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e", paddingRight: "5px" },
}));

const POAddress = ({
  updateUserInfo,
  setSelectVerify,
  selectVerify,
  profile,
  setShipping,
  states,
  userInfo,
}) => {
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const isSmall = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const [showSpinner, setShowSpinner] = useState(false);
  const [address1, setAddress1] = useState("");
  const stateList = stateFunctions.mapStatesToList(states);
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const postalCodeLength = countryCode === "USA" ? 5 : 4;

  const { register, errors, handleSubmit, setValue, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    shouldUnregister: false,
    defaultValues: {
      shippingState: {
        abbrev: profile[0].state,
        label:
          profile[0] === undefined ||
          profile[0].state === null ||
          profile[0].state === ""
            ? ""
            : stateFunctions.getStateNameFromShortName("IA", states),
      },
    },
  });
  const { t } = useTranslation();
  const classes = useStyles();

  const submitAddress = (data) => {
    setShowSpinner(true);
    let addressInformation = {
      homeAddress1: data.address1,
      city: data.city,
      county: data.county,
      state: stateFunctions.getStateShortName(data.shippingState.label, states),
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
  };

  const isEmpty = (obj) =>
    Object.keys(obj).length === 0 && obj.constructor === Object;

  useEffect(async () => {
    register("address1", { required: true });
    if (!isEmpty(userInfo)) {
      setAddress1(userInfo.homeAddress1);
      setValue("address1", userInfo.homeAddress1);
      setValue("zip", userInfo.zip);
      setValue("city", userInfo.city);
      setValue("shippingState", {
        label: stateFunctions.getStateNameFromShortName(userInfo.state, states),
      });

      return;
    }

    if (
      profile !== undefined &&
      profile[0] !== undefined &&
      states !== undefined
    ) {
      setValue("shippingState", {
        label: stateFunctions.getStateNameFromShortName("IA", states),
      });
    }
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
        placeholder={t("registration.poHomeAddressPlaceHolder")}
        name="address1"
        defaultValue={address1}
        onChange={(event) => {
          const val = event.target.value;
          setAddress1(val);
          setValue("address1", val);
        }}
        disabled={selectVerify}
        error={!!errors.address1}
        helperText={errors.address1 ? errors.address1.message : ""}
        inputRef={register({
          required: {
            value: true,
            message: t("registration.addressRequired"),
          },
          validate: (value) => {
            if (value) {
              return true;
            } else {
              return t("registration.addressRequired");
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
      <TextField
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        required
        label={t("registration.city")}
        name="city"
        placeholder={t("registration.city")}
        error={!!errors.city}
        onChange={(event) => {
          const val = event.target.value;
          setValue("city", val);
        }}
        helperText={errors.city ? errors.city.message : ""}
        inputRef={register({
          required: {
            value: true,
            message: t("registration.cityRequired"),
          },
          minLength: {
            value: 2,
            message: t("registration.cityMinLength"),
          },
          pattern: {
            value: /^[A-Za-z\s-]{2,}$/,
            message: t("registration.cityInvalid"),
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

      {stateList?.length ? (
        <Grid item style={{ paddingTop: 12 }}>
          <Controller
            name="shippingState"
            defaultValue={null}
            render={(props) => (
              <Autocomplete
                {...props}
                id="shippingState"
                options={stateList}
                defaultValue="IA"
                getOptionLabel={(option) => option.label}
                //isOptionEqualToValue={(option) => option.label}
                isOptionEqualToValue={(option, value) =>
                  value.label === option.label
                }
                sx={{
                  "& .MuiInputBase-root": {
                    height: isXtraSmall ? "30px" : "50px",
                  },
                }}
                onChange={(_, data) => {
                  props.onChange(data);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    name="shippingState"
                    size="small"
                    label={t("appointments.installStateLabel")}
                    placeholder={t("appointments.installStatePlaceholder")}
                    variant="outlined"
                    error={!!errors.lpState}
                    helperText={errors.lpState ? errors.lpState.message : ""}
                    sx={{
                      ".MuiInputBase-root": {
                        height: isXtraSmall
                          ? "30px"
                          : isSmall
                          ? "40px"
                          : "50px",
                        fontSize: isXtraSmall
                          ? "14px"
                          : isSmall
                          ? "16px"
                          : "20px",
                        paddingTop: isXtraSmall ? "2px !important" : "6px",
                      },
                    }}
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
                message: t("registration.stateRequired"),
              },
              validate: (value) => {
                if (value) {
                  return true;
                } else {
                  return t("registration.stateRequired");
                }
              },
            }}
          />
        </Grid>
      ) : null}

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
        onChange={(event) => {
          const val = event.target.value;
          setValue("zip", val);
        }}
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
            const isValidZip =
              countryCode === "USA"
                ? /^[0-9]{5}$/.test(value)
                : value.replace(/\D/g, "").length >= postalCodeLength;

            if (isValidZip) {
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

POAddress.propTypes = {
  updateUserInfo: PropTypes.func,
  setSelectVerify: PropTypes.func,
  setShipping: PropTypes.func,
  selectVerify: PropTypes.bool.isRequired,
  profile: PropTypes.array,
  onChange: PropTypes.func,
  states: PropTypes.array.isRequired,
  userInfo: PropTypes.object,
};

function mapStateToProps(state) {
  return {
    states: state.states,
  };
}

export default connect(mapStateToProps, null)(POAddress);
