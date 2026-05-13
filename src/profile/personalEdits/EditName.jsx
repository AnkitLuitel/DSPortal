import React from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import PersonOutline from "@mui/icons-material/PersonOutline";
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

const EditName = ({ profile, saveUpdates, submitting, initialProfile }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { register, errors, handleSubmit } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: profile[0].firstName,
      lastName: profile[0].lastName,
    },
  });
  const onSubmit = (data) => {
    let newData = {
      ...initialProfile,
      ...data,
    };

    saveUpdates(newData);
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="firstName"
        label={t("profile.firstName")}
        name="firstName"
        autoFocus
        disabled={submitting}
        error={!!errors.firstName}
        helperText={errors.firstName ? errors.firstName.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.firstNameRequired") },
        })}
        size="small"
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
        label={t("profile.lastName")}
        name="lastName"
        disabled={submitting}
        error={!!errors.lastName}
        helperText={errors.lastName ? errors.lastName.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.lastNameRequired") },
        })}
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PersonOutline className={classes.inputIco} />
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
              // style={{ width: 240, height: 50 }}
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

EditName.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired,
};

export default EditName;
