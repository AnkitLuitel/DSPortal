import React from "react";
import { Autocomplete, Grid, TextField, Typography } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SquareButton } from "../../_helpers/customMUI";
import SendIcon from "@mui/icons-material/Send";
import { BarLoader } from "react-spinners";
import { connect } from "react-redux";
import PropTypes from "prop-types";

const monthsList = Array(25)
  .fill(null)
  .map((item, index) => ({ value: index, label: index.toString() }))
  .slice(3, 25);

const DeviceLength = ({
  profile,
  submitting,
  setStep,
  handleProfileUpdate,
}) => {
  const { t } = useTranslation();
  const { handleSubmit, control, errors } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      monthsNeeded: monthsList[3],
    },
  });

  const onSubmit = (data) => {
    let newData = {
      ...profile[0],
      contractEnd: data.monthsNeeded.value,
    };
    handleProfileUpdate(newData);
    setStep(8);
  };
  return (
    <div style={{ paddingTop: 40, marginTop: 40 }}>
      {/* Todo: remove this styling ^^^ */}
      <Grid
        container
        direction="column"
        alignItems="center"
        justifyContent="center"
      >
        {submitting && <BarLoader />}
        {!submitting && (
          <>
            <Grid item>
              <Typography>{t("appointments.DeviceLengthQuestion")}</Typography>
            </Grid>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid item style={{ paddingTop: 12 }}>
                <Controller
                  name="monthsNeeded"
                  control={control}
                  rules={{
                    required: {
                      value: true,
                      message: t("appointments.DeviceLengthError"),
                    },
                  }}
                  render={(props) => (
                    <Autocomplete
                      {...props}
                      disabled={submitting}
                      style={{ width: 300 }}
                      options={monthsList}
                      // getOptionLabel={(option) => option.display}
                      // isOptionEqualToValue={(option, value) =>
                      //   value.display === option.display
                      // }
                      onChange={(_, data) => props.onChange(data)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={t("appointments.DeviceLengthMonths")}
                          size="small"
                          error={!!errors.monthsNeeded}
                          helperText={
                            errors.monthsNeeded
                              ? errors.monthsNeeded.message
                              : ""
                          }
                          InputLabelProps={{ shrink: true }}
                        />
                      )}
                    />
                  )}
                />
              </Grid>
              <Grid item style={{ textAlign: "center", paddingTop: 12 }}>
                <SquareButton
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={!!errors.monthsNeeded || submitting}
                >
                  <SendIcon />
                </SquareButton>
              </Grid>
            </form>
          </>
        )}
      </Grid>
    </div>
  );
};

DeviceLength.propTypes = {
  profile: PropTypes.array.isRequired,
  submitting: PropTypes.bool.isRequired,
  handleProfileUpdate: PropTypes.func.isRequired,
  setStep: PropTypes.func.isRequired,
  onChange: PropTypes.func,
};

function mapStateToProps(state) {
  return {
    profile: state.profile,
  };
}

const mapDispatchToProps = {};

export default connect(mapStateToProps, mapDispatchToProps)(DeviceLength);

// TODO :
// How to develop without going through appointment process?
// Remove dummy route
