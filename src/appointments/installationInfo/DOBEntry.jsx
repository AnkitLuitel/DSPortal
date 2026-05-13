import React from "react";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

import { SquareButton } from "../../_helpers/customMUI";
import { BarLoader } from "@/_components/loaders/BarLoader";

import Grid from "@mui/material/Grid";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, enAU } from "date-fns/locale";
import { format } from "date-fns";
import SendIcon from "@mui/icons-material/Send";

const DOBEntry = ({
  profile,
  submitting,
  setSubmitting,
  step,
  setStep,
  handleProfileUpdate,
}) => {
  const { t } = useTranslation();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const locale = countryCode === "USA" ? enUS : enAU;
  const { errors, handleSubmit, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      dob: profile[0].dob,
    },
  });

  const onSubmit = (data) => {
    setSubmitting(true);
    // ToDo : does this need to change for AU?
    let formattedDate =
      format(new Date(data.dob), "dd/MM/yyyy").toString() + " 12:00:00 AM";

    let bday = { dob: formattedDate };
    let updatedData = {
      ...data,
      ...bday,
    };
    let newData = {
      ...profile[0],
      ...updatedData,
    };
    handleProfileUpdate(newData);
    setSubmitting(false);
    setStep(5);
  };

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)}>
      <Grid
        container
        alignItems="center"
        justifyContent="center"
        direction="column"
      >
        <Grid item>
          <LocalizationProvider
            dateAdapter={AdapterDateFns}
            adapterLocale={locale}
          >
            <Controller
              control={control}
              name="dob"
              render={(props) => (
                <DesktopDatePicker
                  {...props}
                  id="dob"
                  label={t("profile.dobLabel")}
                  inputFormat={
                    countryCode === "AU" ? "dd/MM/yyyy" : "MM/dd/yyyy"
                  }
                  disableFuture
                  openTo="year"
                  views={["year", "month", "day"]}
                  disabled={submitting}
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
            />
          </LocalizationProvider>
        </Grid>
        <Grid item>
          {submitting === false && step === 4 ? (
            <SquareButton
              type="submit"
              size="medium"
              variant="contained"
              color="primary"
              disabled={submitting}
            >
              <SendIcon />
            </SquareButton>
          ) : submitting === true ? (
            <BarLoader />
          ) : (
            <></>
          )}
        </Grid>
      </Grid>
    </form>
  );
};

DOBEntry.propTypes = {
  profile: PropTypes.array,
  handleProfileUpdate: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  setSubmitting: PropTypes.func,
  step: PropTypes.number,
  setStep: PropTypes.func,
};

export default DOBEntry;
