import React from "react";
import { useForm, Controller } from "react-hook-form";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, enAU } from "date-fns/locale";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import { TextField } from "@mui/material";
import moment from "moment-timezone";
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

const EditBirthday = ({ profile, saveUpdates, submitting, initialProfile }) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const locale = countryCode === "USA" ? enUS : enAU;
  const classes = useStyles();
  const { t } = useTranslation();
  const { errors, handleSubmit, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      dob: profile[0].dob,
    },
  });
  const onSubmit = (data) => {
    let formattedDate = new Intl.DateTimeFormat("en-US")
      .format(new Date(data.dob))
      .toString();
    let bday = { dob: formattedDate };
    let updatedData = {
      ...data,
      ...bday,
    };
    let newData = {
      ...initialProfile,
      ...updatedData,
    };
    saveUpdates(newData);
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={locale}>
        <Controller
          control={control}
          name="dob"
          rules={{
            required: {
              value: true,
              message: t("registration.dateOfBirthRequired"),
            },
            validate: (value) => {
              let minDate = moment().subtract(100, "years");
              let maxDate = moment().subtract(14, "years");
              if (value.toString() === "Invalid Date")
                return t("registration.dateOfBirthInvalid");
              if (value < minDate || value > maxDate) {
                return t("registration.dateOfBirthInvalid");
              }
              return true;
            },
          }}
          render={(props) => (
            <DesktopDatePicker
              {...props}
              id="dob"
              label={t("profile.dobLabel")}
              inputFormat={countryCode === "AU" ? "dd/MM/yyyy" : "MM/dd/yyyy"}
              disableFuture
              openTo="year"
              views={["year", "month", "day"]}
              // disabled={disableInputs}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  required
                  margin="normal"
                  size="small"
                  error={!!errors.dob}
                  helperText={errors.dob ? errors.dob.message : ""}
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

EditBirthday.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired,
};

export default EditBirthday;
