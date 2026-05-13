import React, { useState } from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from '@mui/styles/makeStyles';
import withStyles from '@mui/styles/withStyles';
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import IconButton from "@mui/material/IconButton";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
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

const EditPassword = ({ saveUpdates, submitting }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [values, setValues] = useState({ showPassword: false });
  const { register, errors, handleSubmit, watch } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const onSubmit = (data) => {
    saveUpdates(data.password);
  };
  const handleClickShowPassword = () => {
    setValues({ ...values, showPassword: !values.showPassword });
  };
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="password"
        label={t("profile.password")}
        name="password"
        autoComplete="current-password"
        type={values.showPassword ? "text" : "password"}
        disabled={submitting}
        error={!!errors.password}
        helperText={errors.password ? errors.password.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.passwordRequired") },
          pattern: {
            value:
              /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])(?!.*\s).{8,24}$/,
            message: t("profile.passwordValid"),
          },
        })}
        size="small"

        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlinedIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={handleClickShowPassword}
                onMouseDown={handleMouseDownPassword}
                size="large">
                {values.showPassword ? <Visibility /> : <VisibilityOff />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="confirmPassword"
        label={t("profile.confirmPassword")}
        name="confirmPassword"
        autoComplete="current-password"
        type={"password"}
        disabled={submitting}
        error={!!errors.confirmPassword}
        helperText={
          errors.confirmPassword ? errors.confirmPassword.message : ""
        }
        inputRef={register({
          required: {
            value: true,
            message: t("profile.confirmPasswordReq"),
          },
          validate: (value) => {
            if (value === watch("password")) {
              return true;
            } else {
              return t("profile.confirmPassword");
            }
          },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlinedIcon className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
        size="small"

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
        </Grid>
        <Grid item style={{ padding: 10, textAlign: "center" }}>
          <RedTextTypography>{t("profile.passwordWarning")}</RedTextTypography>
        </Grid>
      </Grid>
    </form>
  );
};

EditPassword.propTypes = {
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
};

export default EditPassword;
