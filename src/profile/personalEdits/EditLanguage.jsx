import React from "react";
import { useForm, Controller } from "react-hook-form";
import PropTypes from "prop-types";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import { SaveLoader } from "@/_components";
import { langConversionHelper } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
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

const EditLanguage = ({ profile, saveUpdates, submitting, initialProfile }) => {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const lngs = langConversionHelper.languageList();
  const { errors, handleSubmit, control } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      langPref: {
        languageID: profile[0].languageID,
        displayName: langConversionHelper.findLanguage(profile[0].languageID),
      },
    },
  });
  const onSubmit = (data) => {
    let updatedData = {
      languageID: data.langPref.languageID,
    };
    let newData = {
      ...initialProfile,
      ...updatedData,
    };
    // update language selection in accordance with preference
    let prefLang = langConversionHelper.findLanguageAbbrev(
      data.langPref.languageID
    );
    i18n.changeLanguage(prefLang);
    let updatedUser = {
      ...user,
      languageID: data.langPref.languageID,
    };
    cookies.set("lifesaferUser", JSON.stringify(updatedUser), {
      path: "/",
      sameSite: "strict",
    });
    saveUpdates(newData);
  };

  return (
    <form className={classes.form} onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="langPref"
        render={(props) => (
          <Autocomplete
            {...props}
            id="langPref"
            options={lngs}
            getOptionLabel={(option) => option.displayName}
            isOptionEqualToValue={(option, value) =>
              value.languageID === option.languageID
            }
            onChange={(_, data) => props.onChange(data)}
            renderInput={(params) => (
              <TextField
                {...params}
                margin="normal"
                size="small"
                label={t("profile.defaultLanguage")}
                placeholder={t("profile.languageSelect")}
                variant="outlined"
                disabled={submitting}
                error={!!errors.langPref}
                helperText={errors.langPref ? errors.langPref.message : ""}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            )}
          />
        )}
        control={control}
        rules={{
          required: {
            value: true,
            message: t("profile.languagePrefReq"),
          },
        }}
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
              //  style={{ width: 240, height: 50 }}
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

EditLanguage.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  onChange: PropTypes.func,
  initialProfile: PropTypes.object.isRequired,
};

export default EditLanguage;
