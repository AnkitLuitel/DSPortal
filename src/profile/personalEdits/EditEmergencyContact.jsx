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
import PhoneIcon from "@mui/icons-material/Phone";
import TextMaskPhone from "../../_components/TextMaskPhone";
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
const EditEmergencyContact = ({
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
      emergencyContactFirst: profile[0].contactFirstName,
      emergencyContactLast: profile[0].contactLastName,
      emergencyContactPhone: profile[0].contactPhone === null || profile[0].contactPhone === undefined ? "" : profile[0].contactPhone.replace(/\D/g, "").length === 10 ? profile[0].contactPhone : null
    }
  });
  const onSubmit = data => {
    let currentData = {
      contactFirstName: data.emergencyContactFirst,
      contactLastName: data.emergencyContactLast,
      contactPhone: data.emergencyContactPhone === null || data.emergencyContactPhone === undefined ? "" : data.emergencyContactPhone.replace(/\D/g, "")
    };
    let newData = {
      ...initialProfile,
      ...currentData
    };
    saveUpdates(newData);
  };
  return <StyledRoot>
    <form className={"form"} onSubmit={handleSubmit(onSubmit)}>
      <TextField variant="outlined" margin="normal" fullWidth id="emergencyContactFirst" label={t("profile.eContactFirstName")} name="emergencyContactFirst" autoFocus disabled={submitting} error={!!errors.emergencyContactFirst} helperText={errors.emergencyContactFirst ? errors.emergencyContactFirst.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <PersonOutline className={"inputIco"} />
            </InputAdornment>
        },
        htmlInput: {
          ...register("emergencyContactFirst", {
            required: {
              value: true,
              message: t("profile.eContactFirstNameReq")
            },
            minLength: {
              value: 2,
              message: t("profile.eContactFirstNameReq")
            }
          })
        }
      }} />
      <TextField variant="outlined" margin="normal" fullWidth id="emergencyContactLast" label={t("profile.eContactLastName")} name="emergencyContactLast" disabled={submitting} error={!!errors.emergencyContactLast} helperText={errors.emergencyContactLast ? errors.emergencyContactLast.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <PersonOutline className={"inputIco"} />
            </InputAdornment>
        },
        htmlInput: {
          ...register("emergencyContactLast", {
            required: {
              value: true,
              message: t("profile.eContactLastNameReq")
            },
            minLength: {
              value: 2,
              message: t("profile.eContactLastNameReq")
            }
          })
        }
      }} />
      <TextField variant="outlined" margin="normal" fullWidth id="emergencyContactPhone" label={t("profile.eContactPhone")} name="emergencyContactPhone" disabled={submitting} error={!!errors.emergencyContactPhone} helperText={errors.emergencyContactPhone ? errors.emergencyContactPhone.message : ""} size="small" slotProps={{
        input: {
          startAdornment: <InputAdornment position="start">
              <PhoneIcon className={"inputIco"} />
            </InputAdornment>,
          inputComponent: TextMaskPhone
        },
        htmlInput: {
          ...register("emergencyContactPhone", {
            required: {
              value: true,
              message: t("profile.eContactPhoneRequired")
            },
            validate: value => {
              if (value.replace(/\D/g, "").length === 10) {
                return true;
              } else {
                return t("profile.eContactPhoneValidation");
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
          // style={{ width: 240, height: 50 }}
          // style={{width:100,height:35}}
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
TextMaskPhone.propTypes = {
  inputRef: PropTypes.func
};
EditEmergencyContact.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired
};
export default EditEmergencyContact;
