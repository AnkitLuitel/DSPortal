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
import PersonOutline from "@mui/icons-material/PersonOutlineOutlined";
import CheckIcon from '@mui/icons-material/Check';
const componentStyles = theme => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1)
  },
  submit: {
    margin: theme.spacing(3, 0, 2)
  },
  buttonIco: {
    width: 24,
    height: 24,
    marginRight: 10,
    marginTop: 7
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
const EditName = ({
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
    formState: {
      errors
    }
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: profile[0].firstName,
      lastName: profile[0].lastName
    }
  });
  const onSubmit = data => {
    let newData = {
      ...initialProfile,
      ...data
    };
    saveUpdates(newData);
  };
  return <StyledRoot>
    <form className={"form"} onSubmit={handleSubmit(onSubmit)}>
      <TextField variant="outlined" margin="normal" fullWidth id="firstName" label={t("profile.firstName")} name="firstName" autoFocus disabled={submitting} error={!!errors.firstName} helperText={errors.firstName ? errors.firstName.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <PersonOutline className={"inputIco"} />
            </InputAdornment>
        },
        htmlInput: {
          ...register("firstName", {
            required: {
              value: true,
              message: t("profile.firstNameRequired")
            }
          })
        }
      }} />
      <TextField variant="outlined" margin="normal" fullWidth id="lastName" label={t("profile.lastName")} name="lastName" disabled={submitting} error={!!errors.lastName} helperText={errors.lastName ? errors.lastName.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <PersonOutline className={"inputIco"} />
            </InputAdornment>
        },
        htmlInput: {
          ...register("lastName", {
            required: {
              value: true,
              message: t("profile.lastNameRequired")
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
          // style={{ width: 240, height: 50 }}
          style={{
            height: 35
          }} startIcon={<CheckIcon />}>
              {t("profile.update")}
            </Button> : <SaveLoader />}
        </Grid>
      </Grid>
    </form>
  
    </StyledRoot>;
};
EditName.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired
};
export default EditName;
