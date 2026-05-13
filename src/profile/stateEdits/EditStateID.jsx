import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, enAU } from "date-fns/locale";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import FeaturedVideoOutlinedIcon from "@mui/icons-material/FeaturedVideoOutlined";
import { stateFunctions } from "../../_helpers/US-States";
import { connect } from "react-redux";
import CheckIcon from '@mui/icons-material/Check';

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

const EditStateID = ({
  profile,
  saveUpdates,
  submitting,
  initialProfile,
  states,
}) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const locale = countryCode === "USA" ? enUS : enAU;
  const classes = useStyles();
  const { t } = useTranslation();
  const europeState = () => {
    let states = [
      {
        shortName: "NZL",
        label: "New Zealand",
      },
    ];
    if (profile[0]?.country == "KOR") {
      states = [
        {
          shortName: "KOR",
          label: "South Korea",
        },
      ];
    }
    return states;
  };
  const stateList =
    profile[0]?.country === "NZL" || profile[0]?.country === "KOR"
      ? europeState()
      : stateFunctions.mapStatesToList(states);

  const { register, errors, handleSubmit, control, setValue } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      idState: {
        shortName: profile[0].dlState,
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
    let updatedState = {
      dlState: data.idState.shortName,
    };
    let formattedDate = new Intl.DateTimeFormat("en-US")
      .format(new Date(data.idExpiration))
      .toString();
    let expire = { dlExpirationDate: formattedDate };
    let updatedData = {
      ...data,
      ...updatedState,
      ...expire,
    };
    let newData = {
      ...initialProfile,
      ...updatedData,
    };
    saveUpdates(newData);
  };

  useEffect(() => {
    if (profile[0]?.country === "NZL") {
      setValue("idState", {
        shortName: "NZL",
        label: "New Zealand",
      });
    } else if(profile[0]?.country === "KOR") {
      setValue("idState", {
        shortName: "KOR",
        label: "South Korea",
      });
    } else {
      setValue("idState", {
        shortName: profile[0].dlState,
        label: stateFunctions.getStateNameFromShortName(
          profile[0].dlState,
          states
        ),
      });
    }
  }, []);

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
            isOptionEqualToValue={(option, value) =>
              value.label === option.label
            }
            onChange={(_, data) => props.onChange(data)}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                margin="normal"
                label={t("profile.state")}
                placeholder={t("profile.stateSelect")}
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
        fullWidth
        id="dlNum"
        label={t("profile.IDNumber")}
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
        size="small"
      />

      <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={locale}>
        <Controller
          control={control}
          name="idExpiration"
          render={(props) => (
            <DesktopDatePicker
              {...props}
              id="idExpiration"
              label={t("profile.expDate")}
              inputFormat={countryCode === "AU" ? "dd/MM/yyyy" : "MM/dd/yyyy"}
              disablePast
              openTo="year"
              views={["year", "month", "day"]}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  required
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
          size="small"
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
            <Button
              type="submit"
              size="small"
              variant="contained"
              color="primary"
              disabled={submitting}
              className={classes.submit}
              // style={{ width: 240, height: 50 }}
              // style={{width:100,height:35}}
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

EditStateID.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  onChange: PropTypes.func,
  initialProfile: PropTypes.object.isRequired,
  states: PropTypes.array.isRequired,
};

function mapStateToProps(state) {
  return { states: state.states };
}

export default connect(mapStateToProps, null)(EditStateID);
