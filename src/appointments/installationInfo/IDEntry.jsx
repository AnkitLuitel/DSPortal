import React from "react";
import { connect } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { enUS, enAU } from "date-fns/locale";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import SendIcon from "@mui/icons-material/Send";
import InputAdornment from "@mui/material/InputAdornment";

import FeaturedVideoOutlinedIcon from "@mui/icons-material/FeaturedVideoOutlined";
import { SquareButton } from "../../_helpers/customMUI";
import { stateFunctions } from "../../_helpers/US-States";

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

const IDEntry = ({
  profile,
  submitting,
  setStep,
  handleProfileUpdate,
  states,
  selectedDeviceType,
}) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");

  const locale = countryCode === "USA" ? enUS : enAU;

  const classes = useStyles();
  const { t } = useTranslation();
  const stateList = stateFunctions.mapStatesToList(states);

  const { register, errors, handleSubmit, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      idState: {
        abbrev: profile[0].dlState,
        label: stateFunctions.getStateNameFromShortName(
          profile[0].dlState,
          states
        ),
      },
      dlNum: profile[0].dlNum,
      idExpiration: profile[0].dlExpirationDate,
    },
  });

  const onSubmit = (data) => {
    let formattedDate = "";
    if (data.idExpiration !== null && data.idExpiration !== "") {
      formattedDate = new Intl.DateTimeFormat("en-US")
        .format(new Date(data.idExpiration))
        .toString();
    }

    let updatedData = {
      dlNum: data.dlNum,
      dlState: data.idState.shortName,
      dlExpirationDate: formattedDate,
    };
    let newData = {
      ...profile[0],
      ...updatedData,
    };
    handleProfileUpdate(newData);
    let nextStep = 5; //vehicle information
    //skip vehicle info if Portable client
    if (profile[0].clientTypeID === 5 || selectedDeviceType === 5) {
      nextStep = 6;
    }

    setStep(nextStep);
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="idState"
        render={(props) => (
          <Autocomplete
            {...props}
            id="idState"
            options={stateList}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => {
              return value.label === option.label;
            }}
            onChange={(_, data) => props.onChange(data)}
            renderInput={(params) => (
              <TextField
                {...params}
                margin="normal"
                size="small"
                label={t("appointments.IDStateLabel")}
                placeholder={t("appointments.IDStateLabel")}
                variant="outlined"
                disabled={submitting}
                error={!!errors.idState}
                helperText={errors.idState ? errors.idState.message : ""}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            )}
          />
        )}
        control={control}
        rules={{
          required: { value: true, message: t("profile.stateRequired") },
        }}
      />
      <TextField
        onInput={(e) => {
          e.target.value = e.target.value.toString().toUpperCase();
        }}
        variant="outlined"
        margin="normal"
        size="small"
        fullWidth
        id="dlNum"
        label={t("profile.IDNumber")}
        placeholder={t("appointments.IDNumberLabel")}
        name="dlNum"
        disabled={submitting}
        error={!!errors.dlNum}
        helperText={errors.dlNum ? errors.dlNum.message : ""}
        inputRef={register({
          required: {
            value: true,
            message: t("profile.IDNumberRequired"),
          },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <FeaturedVideoOutlinedIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />
      <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={locale}>
        <Controller
          control={control}
          name="idExpiration"
          rules={{
            required: {
              value: true,
              message: t("appointments.IdExpDateRequired"),
            },
          }} // fix this!!!
          render={(props) => (
            <DesktopDatePicker
              {...props}
              id="idExpiration"
              label={t("appointments.IdExpDateLabel")}
              inputFormat={countryCode === "AU" ? "dd/MM/yyyy" : "MM/dd/yyyy"}
              disablePast={true}
              openTo="year"
              views={["year", "month", "day"]}
              disabled={submitting}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  // required
                  margin="normal"
                  size="small"
                  error={!!errors.idExpiration}
                  helperText={
                    errors.idExpiration ? errors.idExpiration.message : ""
                  }
                  InputLabelProps={{ shrink: true }}
                />
              )}
            />
          )}
        />
      </LocalizationProvider>
      <Grid
        container
        alignItems="center"
        justifyContent="center"
        direction="column"
      >
        <Grid item>
          {submitting === false ? (
            <SquareButton
              type="submit"
              size="medium"
              variant="contained"
              color="primary"
              disabled={submitting}
            >
              <SendIcon />
            </SquareButton>
          ) : (
            <SaveLoader />
          )}
        </Grid>
      </Grid>
    </form>
  );
};

IDEntry.propTypes = {
  profile: PropTypes.array.isRequired,
  handleProfileUpdate: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  setStep: PropTypes.func,
  onChange: PropTypes.func,
  states: PropTypes.array.isRequired,
  selectedDeviceType: PropTypes.number,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
    states: state.states,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(IDEntry);
