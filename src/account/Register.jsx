import React, { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { accountService, alertService } from "@/_services";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import PersonOutline from "@mui/icons-material/PersonOutline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const useStyles = makeStyles((theme) => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: { margin: theme.spacing(3, 0, 2) },
  buttonIco: { width: 24, height: 24, marginRight: 10, marginTop: 7 },
  inputIco: { opacity: 0.6, color: "#1c355e" },
}));

function Register({ history }) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [values, setValues] = useState({ showPassword: false });
  const { register, errors, handleSubmit, watch } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const onSubmit = (data) => {
    //setStatus();
    //setSubmitting(true);
    accountService
      .register(data)
      .then(() => {
        toast.success(t("account.registrationSuccess"));
        history.push("login");
      })
      .catch((error) => {
        //setSubmitting(false);
        if (error === "Exists") {
          toast.error(t("account.registrationFail"));
        } else {
          alertService.error(error);
        }
      });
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
        id="firstName"
        size="small"
        label="First Name"
        name="firstName"
        autoFocus
        error={!!errors.firstName}
        helperText={errors.firstName ? errors.firstName.message : ""}
        inputRef={register({
          required: { value: true, message: "First Name is required." },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PersonOutline className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="lastName"
        size="small"
        label="Last Name"
        name="lastName"
        error={!!errors.lastName}
        helperText={errors.lastName ? errors.lastName.message : ""}
        inputRef={register({
          required: { value: true, message: "Last Name is required." },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PersonOutline className={classes.inputIco} />
            </InputAdornment>
          ),
        }}
      />
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        size="small"
        id="email"
        label="Email Address"
        name="email"
        autoComplete="email"
        error={!!errors.email}
        helperText={errors.email ? errors.email.message : ""}
        inputRef={register({
          required: { value: true, message: "Email is required." },
          pattern: {
            value: /^\S+@\S+$/i,
            message: "Invalid email address.",
          },
        })}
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
        size="small"
        id="password"
        label="Password"
        name="password"
        autoComplete="current-password"
        type={values.showPassword ? "text" : "password"}
        error={!!errors.password}
        helperText={errors.password ? errors.password.message : ""}
        inputRef={register({
          required: { value: true, message: "Password is required." },
          pattern: {
            value:
              /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])(?!.*\s).{8,24}$/,
            message:
              "Password must be between 8 - 24 characters in length, contain at least 1 upper case letter, 1 lower case letter, 1 number, and 1 special character. ",
          },
        })}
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
        size="small"
        id="confirmPassword"
        label="Confirm Password"
        name="confirmPassword"
        autoComplete="current-password"
        type={"password"}
        error={!!errors.confirmPassword}
        helperText={
          errors.confirmPassword ? errors.confirmPassword.message : ""
        }
        inputRef={register({
          required: {
            value: true,
            message: "Password Confirmation is required.",
          },
          validate: (value) => {
            if (value === watch("password")) {
              return true;
            } else {
              return "The password must match.";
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
      />
      {/* <FormControlLabel
        control={
          <Checkbox
            //checked={state.checkedB}
            //onChange={handleChange}
            name="acceptTerms"
            color="primary"
            error={!!errors.passwordConfirm}
            helperText={errors.acceptTerms ? errors.acceptTerms.message : ""}
            inputRef={register({
              required: {
                value: true,
                message:
                  "Terms and conditions must be accepted to use this site.",
              },
            })}
          />
        }
        label="Accept Terms and Conditions"
      /> */}
      <Grid container alignItems="center" justifyContent="center" direction="column">
        <Grid item>
          <Button
            type="submit"
            size="medium"
            variant="contained"
            color="primary"
            className={classes.submit}
            style={{ width: 240, height: 50 }}
          >
            Register
          </Button>
        </Grid>
        <Grid item>
          <img src={"./src/_images/orLine.png"} alt="OR" />
        </Grid>
        <Grid item style={{ paddingBottom: 15 }}>
          <RouterLink to="/login" style={{ textDecoration: "none" }}>
            <Button
              type="submit"
              size="medium"
              variant="contained"
              color="secondary"
              style={{ width: 240, height: 50 }}
            >
              Back to Sign In
            </Button>
          </RouterLink>
        </Grid>
      </Grid>
    </form>
  );
}

Register.propTypes = {
  history: PropTypes.object,
};

export default Register;
