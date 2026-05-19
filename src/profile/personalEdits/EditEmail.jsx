import React from "react";
import { styled } from "@mui/material/styles";
import { useForm } from "react-hook-form";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { SaveLoader } from "@/_components";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import { Typography } from "@mui/material";
import CheckIcon from '@mui/icons-material/Check';
import { styledSlots, resolveStyledSlots } from "../../_helpers/styledSlots";
const RedTextTypography = styled(Typography)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    fontSize: 18,
    color: "#d1495b",
    fontStyle: "italic"
  }
}, theme)));
const componentStyles = theme => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1)
  },
  submit: {
    margin: theme.spacing(3, 0, 2)
  },
  inputIco: {
    opacity: 0.6,
    color: "#1c355e"
  }
});
const StyledRoot = styled("div")(({
  theme
}) => ({
  display: "contents",
  ...Object.entries(componentStyles(theme)).reduce((acc, [className, style]) => ({
    ...acc,
    [`& .${className}, &.${className}`]: style
  }), {})
}));
const EditEmail = ({
  profile,
  saveUpdates,
  submitting,
  initialProfile
}) => {
  const {
    t
  } = useTranslation();
  const {
    register,
    handleSubmit,
    watch,
    formState: {
      errors
    }
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange"
  });
  const onSubmit = data => {
    let currentData = {
      email: data.newEmail
    };
    let newData = {
      ...initialProfile,
      ...currentData
    };
    saveUpdates(newData);
  };
  return <StyledRoot>
    <form className={"form"} onSubmit={handleSubmit(onSubmit)}>
      <Grid container style={{
        marginTop: 10,
        marginBottom: 5
      }} sx={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column"
      }}>
        <Grid>
          <Typography style={{
            fontSize: 18
          }}>
            {t("profile.currentEmail")}: {profile[0].email}
          </Typography>
        </Grid>
      </Grid>
      <TextField variant="outlined" margin="normal" fullWidth id="newEmail" label={t("profile.newEmail")} name="newEmail" autoFocus disabled={submitting} error={!!errors.newEmail} helperText={errors.newEmail ? errors.newEmail.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <EmailOutlinedIcon className={"inputIco"} />
            </InputAdornment>
        },
        htmlInput: {
          ...register("newEmail", {
            required: {
              value: true,
              message: t("profile.newEmailRequired")
            },
            pattern: {
              value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
              message: t("profile.emailInvalid")
            }
          })
        }
      }} />
      <TextField variant="outlined" margin="normal" fullWidth id="confirmEmail" label={t("profile.confirmEmail")} name="confirmEmail" disabled={submitting} error={!!errors.confirmEmail} helperText={errors.confirmEmail ? errors.confirmEmail.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <EmailOutlinedIcon className={"inputIco"} />
            </InputAdornment>
        },
        htmlInput: {
          ...register("confirmEmail", {
            required: {
              value: true,
              message: t("profile.confirmEmailRequired")
            },
            pattern: {
              value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
              message: t("profile.emailInvalid")
            },
            validate: value => {
              if (value === watch("newEmail")) {
                return true;
              } else {
                return t("profile.matchEmail");
              }
            }
          })
        }
      }} />
      <Grid container sx={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column"
      }}>
        <Grid>
          {submitting === false ? <Button type="submit" size="small" variant="contained" color="primary" disabled={submitting} className={"submit"}
          //style={{ width: 240, height: 50 }}
          // style={{width:100,height:35}}
          style={{
            height: 35
          }} startIcon={<CheckIcon />}>
              {t("profile.update")}
            </Button> : <SaveLoader />}
        </Grid>
        <Grid style={{
          padding: 10,
          textAlign: "center"
        }}>
          <RedTextTypography>{t("profile.emailWarning")}</RedTextTypography>
        </Grid>
      </Grid>
    </form>
  
    </StyledRoot>;
};
EditEmail.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired
};
export default EditEmail;
