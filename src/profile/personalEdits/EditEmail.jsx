import React from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from '@mui/styles/makeStyles';
import withStyles from '@mui/styles/withStyles';
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import { Typography } from "@mui/material";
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

const EditEmail = ({ profile, saveUpdates, submitting, initialProfile }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { register, errors, handleSubmit, watch } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const onSubmit = (data) => {
    let currentData = { email: data.newEmail };
    let newData = {
      ...initialProfile,
      ...currentData,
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
            {t("profile.currentEmail")}: {profile[0].email}
          </Typography>
        </Grid>
      </Grid>
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="newEmail"
        label={t("profile.newEmail")}
        name="newEmail"
        autoFocus
        disabled={submitting}
        error={!!errors.newEmail}
        helperText={errors.newEmail ? errors.newEmail.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.newEmailRequired") },
          pattern: {
            value:/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            message: t("profile.emailInvalid"),
          },
        })}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <EmailOutlinedIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="confirmEmail"
        label={t("profile.confirmEmail")}
        name="confirmEmail"
        disabled={submitting}
        error={!!errors.confirmEmail}
        helperText={errors.confirmEmail ? errors.confirmEmail.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.confirmEmailRequired") },
          pattern: {
            value:/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            
            message: t("profile.emailInvalid"),
          },
          validate: (value) => {
            if (value === watch("newEmail")) {
              return true;
            } else {
              return t("profile.matchEmail");
            }
          },
        })}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <EmailOutlinedIcon className={classes.inputIco} />
            </InputAdornment>
          ),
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
              //style={{ width: 240, height: 50 }}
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
        <Grid item style={{ padding: 10, textAlign: "center" }}>
          <RedTextTypography>{t("profile.emailWarning")}</RedTextTypography>
        </Grid>
      </Grid>
    </form>
  );
};

EditEmail.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired,
};

export default EditEmail;
