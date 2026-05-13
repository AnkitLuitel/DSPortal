import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { enUS, enAU } from "date-fns/locale";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import FeaturedVideoOutlinedIcon from "@mui/icons-material/FeaturedVideoOutlined";
// import { stateFunctions } from "../../_helpers/US-States";
import { connect } from "react-redux";
import { BarLoader } from "@/_components";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Typography from "@mui/material/Typography";
import moment from "moment-timezone";

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

const StateId = ({ submitting, loading, onNext, stateList }) => {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const clientData = JSON.parse(sessionStorage.getItem("clientData"));

  const locale = countryCode === "USA" ? enUS : enAU;
  const classes = useStyles();
  const { t } = useTranslation();
  const { register, errors, handleSubmit, control, setValue } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      idState: null,
      dlNum: clientData?.dlNum || "",
      dob: clientData?.dob || null,
    },
  });

  const onSubmit = (data) => {
    const updatedState = {
      dlState: data.idState.shortName,
      idState: data.idState.shortName,
      dlNum: data.dlNum,
      dob: data.dob,
    };

    const formattedDate = new Intl.DateTimeFormat("en-US")
      .format(new Date(data?.dob))
      .toString();

    const dob = { dob: formattedDate };
    const updatedData = {
      ...updatedState,
      ...dob,
    };

    const safeClientData =
      typeof clientData === "object" && clientData !== null ? clientData : {};

    const newData = {
      ...safeClientData,
      ...updatedData,
    };

    sessionStorage.setItem("clientData", JSON.stringify(newData));

    onNext();
  };
  const selectedState =
    stateList?.find((s) => s.shortName === clientData?.dlState) || null;

  useEffect(() => {
    if (!stateList?.length) return;

    if (clientData?.country === "NZL") {
      setValue("idState", stateList[0]);
    } else if (clientData?.country === "KOR") {
      setValue("idState", stateList[0]);
    } else {
      setValue("idState", selectedState);
    }

    setValue("dlNum", clientData?.dlNum || "");
    setValue("dob", clientData?.dob || null);
  }, [stateList]);

  if (loading) {
    return (
      <Grid sx={{ display: "flex", justifyContent: "center", paddingY: 2 }}>
        <BarLoader />
      </Grid>
    );
  }

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="idState"
        render={(props) => (
          <Autocomplete
            {...props}
            id="idState"
            options={stateList}
            getOptionLabel={(option) => option?.label}
            isOptionEqualToValue={(option, value) =>
              option?.shortName === value?.shortName
            }
            onChange={(_, data) => props.onChange(data)}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                margin="normal"
                label={t("profile.state")}
                placeholder={t("quote.chooseState")}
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

      <TextField
        onInput={(e) => {
          e.target.value = e.target.value.toString().toUpperCase();
        }}
        variant="outlined"
        margin="normal"
        fullWidth
        id="dlNum"
        label={t("profile.IDNumber")}
        placeholder={t("profile.IDNumber")}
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

      <Grid sx={{ px: "16px" }}>
        <Typography
          sx={{
            fontSize: 14,
            color: "#707070",
          }}
        >
          {t("quote.haveAnId")}
        </Typography>
      </Grid>
      <Grid
        container
        alignItems="end"
        justifyContent="end"
        direction="column"
        sx={{ mt: 2 }}
      >
        <Grid item>
          <Button
            type="submit"
            size="small"
            variant="contained"
            color="primary"
            style={{ height: 35, width: "90px" }}
            endIcon={<ChevronRightIcon />}
          >
            {t("buttons.nextButton")}
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};

StateId.propTypes = {
  onChange: PropTypes.func,
  submitting: PropTypes.bool,
  clientData: PropTypes.object,
  loading: PropTypes.bool,
  onNext: PropTypes.func,
  stateList: PropTypes.array,
};

function mapStateToProps(state) {
  return { states: state.states };
}

export default connect(mapStateToProps, null)(StateId);
