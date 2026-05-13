import React from "react";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";

import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import PhoneIcon from "@mui/icons-material/Phone";
import TextMaskPhone from "../../_components/TextMaskPhone";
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

const EditPhone = ({ profile, saveUpdates, submitting, initialProfile }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { register, errors, handleSubmit } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      cellPhone:
        profile[0].cellPhone === null || profile[0].cellPhone === undefined
          ? ""
          : profile[0].cellPhone.replace(/\D/g, "").length === 10
          ? profile[0].cellPhone
          : null,
      homePhone:
        profile[0].homePhone === null || profile[0].homePhone === undefined
          ? ""
          : profile[0].homePhone.replace(/\D/g, "").length === 10
          ? profile[0].homePhone
          : null,
    },
  });
  const onSubmit = (data) => {
    let currentData = {
      cellPhone:
        data.cellPhone === null || data.cellPhone === undefined
          ? ""
          : data.cellPhone.replace(/\D/g, ""),
      homePhone:
        data.homePhone === null || data.homePhone === undefined
          ? ""
          : data.homePhone.replace(/\D/g, ""),
    };
    if (currentData.cellPhone === "") {
      currentData = {
        ...currentData,
        textContact : false,
      }
    }

    let newData = {
      ...initialProfile,
      ...currentData,
    };
    

    saveUpdates(newData);
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="homePhone"
        label={t("profile.homePhone")}
        name="homePhone"
        autoFocus
        disabled={submitting}
        error={!!errors.homePhone}
        helperText={errors.homePhone ? errors.homePhone.message : ""}
        inputRef={register({
          required: { value: true, message: t("profile.homePhoneRequired") },
          validate: (value) => {
            if (value.replace(/\D/g, "").length === 10) {
              return true;
            } else {
              return t("profile.phoneValid");
            }
          },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PhoneIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          inputComponent: TextMaskPhone,
        }}
        size="small"

      />
      <TextField
        variant="outlined"
        margin="normal"
        fullWidth
        id="cellPhone"
        label={t("profile.cellPhone")}
        name="cellPhone"
        disabled={submitting}
        error={!!errors.cellPhone}
        helperText={errors.cellPhone ? errors.cellPhone.message : ""}
        inputRef={register({
          validate: (value) => {
            if (
              value.replace(/\D/g, "").length === 10 ||
              value.replace(/\D/g, "").length === 0
            ) {
              return true;
            } else {
              return t("profile.phoneValid");
            }
          },
        })}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PhoneIphoneIcon className={classes.inputIco} />
            </InputAdornment>
          ),
          inputComponent: TextMaskPhone,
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

TextMaskPhone.propTypes = {
  inputRef: PropTypes.func,
};

EditPhone.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired,
};

export default EditPhone;
