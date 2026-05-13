import React, { useState } from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader, ConfirmationDialog } from "@/_components";
import { vinUSService } from "@/_services";

import makeStyles from '@mui/styles/makeStyles';
import withStyles from '@mui/styles/withStyles';
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import Typography from "@mui/material/Typography";

import DriveEtaIcon from "@mui/icons-material/DriveEta";
import { toast } from "react-toastify";
import CheckIcon from '@mui/icons-material/Check';

const RedTextTypography = withStyles({
  root: {
    fontSize: 18,
    color: "#d1495b",
    fontStyle: "italic",
  },
})(Typography);

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

const EditVIN = ({
  vehicle,
  carouselIndex,
  saveUpdates,
  submitting,
  localSubmit,
}) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [vehicleInfo, setVehicleInfo] = useState();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState();
  const { register, errors, handleSubmit, watch } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const onSubmit = (data) => {
    localSubmit(true);
    vinUSService.getVINInfo(data.newVIN).then((x) => {
      //Check to see if valid VIN & Display appropriate response
      if (
        x.Results[9].Value !== null ||
        x.Results[6].Value !== null ||
        x.Results[8].Value !== null
      ) {
        let currentData = {
          vin: data.newVIN,
          vehYear: parseInt(x.Results[9].Value),
          make: x.Results[6].Value,
          model: x.Results[8].Value,
          color: "",
        };
        setVehicleInfo(currentData);

        //Confirmation of Vehicle Year, Make, Model Popup
        const confirmBuilder =
          t("profile.year") +
          x.Results[9].Value +
          t("profile.make") +
          x.Results[6].Value +
          t("profile.model") +
          x.Results[8].Value;
        setConfirmMessage(confirmBuilder);
        setConfirmOpen(true);
        localSubmit(false);
      } else {
        toast.error(t("profile.VINError"), {
          autoClose: false,
        });
        localSubmit(false);
      }
    });
  };
  const onConfirm = () => {
    let newData = {
      ...vehicle[carouselIndex],
      ...vehicleInfo,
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
            {t("profile.currentVIN")}: {vehicle[carouselIndex].vin}
          </Typography>
        </Grid>
      </Grid>
      <TextField
        onInput={(e) => {
          e.target.value = e.target.value.toString().toUpperCase().slice(0, 17);
        }}
        variant="outlined"
        margin="normal"
        fullWidth
        id="newVIN"
        label={t("profile.newVIN")}
        name="newVIN"
        autoFocus
        disabled={submitting}
        error={!!errors.newVIN}
        helperText={errors.newVIN ? errors.newVIN.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.VINRequired") },
          minLength: {
            value: 16,
            message: t("profile.VINValid"),
          },
        })}
        size="small"

        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <DriveEtaIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          autoComplete: "password",
        }}
      />
      <TextField
        onInput={(e) => {
          e.target.value = e.target.value.toString().slice(0, 17);
        }}
        variant="outlined"
        margin="normal"
        fullWidth
        id="confirmVIN"
        label={t("profile.confirmVIN")}
        name="confirmVIN"
        disabled={submitting}
        error={!!errors.confirmVIN}
        helperText={errors.confirmVIN ? errors.confirmVIN.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.VINConfirmRequired") },
          validate: (value) => {
            if (value === watch("newVIN")) {
              return true;
            } else {
              return t("profile.VINMatch");
            }
          },
        })}
        size="small"

        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <DriveEtaIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          autoComplete: "password",
        }}
      />
      <Grid container alignItems="center" justifyContent="center" direction="column">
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
          <ConfirmationDialog
            title={t("profile.vehicleConfirm")}
            open={confirmOpen}
            setOpen={setConfirmOpen}
            onConfirm={() => onConfirm()}
          >
            {confirmMessage}
          </ConfirmationDialog>
        </Grid>
        <Grid item style={{ padding: 10, textAlign: "center" }}>
          <RedTextTypography>{t("profile.VINMessagePart1")}</RedTextTypography>
          <RedTextTypography>{t("profile.VINMessagePart2")}</RedTextTypography>
        </Grid>
      </Grid>
    </form>
  );
};

EditVIN.propTypes = {
  vehicle: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  localSubmit: PropTypes.func.isRequired,
  carouselIndex: PropTypes.number,
};

export default EditVIN;
