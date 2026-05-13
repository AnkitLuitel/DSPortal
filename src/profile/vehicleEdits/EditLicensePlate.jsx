import React from "react";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import Typography from "@mui/material/Typography";
import Autocomplete from "@mui/material/Autocomplete";

import DriveEtaIcon from "@mui/icons-material/DriveEta";
import { connect } from "react-redux";
import { stateFunctions } from "../../_helpers/US-States";
import CheckIcon from '@mui/icons-material/Check';

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

const EditLicensePlate = ({
  vehicle,
  carouselIndex,
  saveUpdates,
  submitting,
  states,
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const stateList = stateFunctions.mapStatesToList(states);
  const { register, errors, handleSubmit, watch, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      lpState: {
        abbrev: vehicle[carouselIndex].issuingState,
        label:
          vehicle[carouselIndex].issuingState === null ||
          vehicle[carouselIndex].issuingState === ""
            ? ""
            : stateFunctions.getStateNameFromShortName(
                vehicle[carouselIndex].issuingState,
                states
              ),
      },
    },
  });
  const onSubmit = (data) => {
    let currentData = { licensePlate: data.newLicensePlate };
    let updatedState = {
      issuingState: stateFunctions.getStateShortName(data.lpState, states),
    };
    let newData = {
      ...vehicle[carouselIndex],
      ...currentData,
      ...updatedState,
    };
    saveUpdates(newData);
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <Grid
        container
        alignItems="center"
        justifyContent="center"
        direction="column"
        style={{ marginTop: 10, marginBottom: 5 }}
      >
        <Grid item>
          <Typography style={{ fontSize: 18 }}>
            {t("profile.currentLP")}
            {vehicle[carouselIndex].licensePlate}
          </Typography>
        </Grid>
      </Grid>
      <Controller
        name="lpState"
        render={(props) => (
          <Autocomplete
            {...props}
            id="lpState"
            options={stateList}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option) => option.label}
            onChange={(_, data) => props.onChange(data)}
            renderInput={(params) => (
              <TextField
                {...params}
                name="lpState"
                margin="normal"
                label={t("profile.state")}
                placeholder={t("profile.stateSelect")}
                variant="outlined"
                disabled={submitting}
                 size="small"
                error={!!errors.lpState}
                helperText={errors.lpState ? errors.lpState.message : ""}
                InputLabelProps={{
                  shrink: true,
                }}
                inputRef={register({
                  required: {
                    value: true,
                  },
                })}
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
          e.target.value = e.target.value.toString().toUpperCase().slice(0, 8);
        }}
        variant="outlined"
        margin="normal"
        fullWidth
        id="newLicensePlate"
        label={t("profile.newLP")}
        name="newLicensePlate"
        autoFocus
        disabled={submitting}
        error={!!errors.newLicensePlate}
        helperText={
          errors.newLicensePlate ? errors.newLicensePlate.message : ""
        }
        inputRef={register({
          required: {
            value: true,
            message: t("profile.licensePlateRequired"),
          },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <DriveEtaIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          autoComplete: "new-password",
        }}
        size="small"

      />
      <TextField
        onInput={(e) => {
          e.target.value = e.target.value.toString().toUpperCase().slice(0, 8);
        }}
        variant="outlined"
        margin="normal"
        fullWidth
        id="confirmLicensePlate"
        label={t("profile.confirmLP")}
        name="confirmLicensePlate"
        disabled={submitting}
        error={!!errors.confirmLicensePlate}
        helperText={
          errors.confirmLicensePlate ? errors.confirmLicensePlate.message : ""
        }
        inputRef={register({
          required: {
            value: true,
            message: t("profile.confirmLPRequired"),
          },
          validate: (value) => {
            if (value === watch("newLicensePlate")) {
              return true;
            } else {
              return t("profile.licensePlateMatch");
            }
          },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <DriveEtaIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          autoComplete: "new-password",
        }}
        size="small"

      />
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
              style={{height:35}}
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

EditLicensePlate.propTypes = {
  vehicle: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  onChange: PropTypes.func,
  carouselIndex: PropTypes.number,
  states: PropTypes.array.isRequired,
};

function mapStateToProps(state) {
  return { states: state.states };
}
export default connect(mapStateToProps, null)(EditLicensePlate);
