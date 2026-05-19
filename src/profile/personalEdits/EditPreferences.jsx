import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { SaveLoader } from "@/_components";
import { green } from "@mui/material/colors";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import CheckIcon from '@mui/icons-material/Check';
import Tooltip from '@mui/material/Tooltip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { styled, useTheme } from "@mui/material/styles";
import { styledSlots, resolveStyledSlots } from "../../_helpers/styledSlots";
const GreenSwitch = styled(Switch)(({
  theme
}) => styledSlots(resolveStyledSlots({
  switchBase: {
    color: "#fff",
    "&$checked": {
      color: green[500]
    },
    "&$checked + $track": {
      backgroundColor: green[500]
    }
  },
  checked: {},
  track: {}
}, theme)));
const componentStyles = theme => ({
  form: {
    width: "100%",
    marginTop: theme.spacing(1)
  },
  submit: {
    margin: theme.spacing(3, 0, 2)
  },
  typo: {
    margin: "14px 0 0 -80px"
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
const EditPreferences = ({
  profile,
  saveUpdates,
  submitting,
  initialProfile
}) => {
  const {
    t
  } = useTranslation();
  const theme = useTheme();
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const phoneNumber = countryCode === "USA" ? "(800) 634-3077" : t("brandInfo.brandPhone.AU");
  const [preferences, setPreferences] = useState({
    //phone: true,
    textContact: profile[0].textContact,
    emailContact: profile[0].emailContact
  });

  // const handleChange = (event) => {
  //   setPreferences({
  //     ...preferences,
  //     [event.target.name]: event.target.checked,
  //   });
  // };

  const handleChange = event => {
    const {
      name,
      checked
    } = event.target;
    if (name === "textContact" && !checked && isMobile) {
      toast.warning(t("profile.textMessageWarning"), {
        autoClose: 5000
      });
    }
    setPreferences(prev => ({
      ...prev,
      [name]: checked
    }));
  };
  const onSubmit = () => {
    if (initialProfile.email === null || initialProfile.email === undefined || initialProfile.email === "") {
      toast.error(<div>
          <Typography variant="h6" style={{
          textDecoration: "underline"
        }}>
            {t("profile.updatePreferencesError")}
          </Typography>
          <Typography variant="body2">
            {t("profile.contactUs") + " " + phoneNumber}
          </Typography>
        </div>);
      return;
    }
    if (initialProfile.cellPhone === null || initialProfile.cellPhone === undefined || initialProfile.cellPhone === "") {
      setPreferences({
        ...preferences,
        textContact: false
      });
    }
    let newData = {
      ...initialProfile,
      ...preferences
    };
    saveUpdates(newData);
  };
  const isDisabled = initialProfile.cellPhone === "" || initialProfile.cellPhone === undefined;
  const isChecked = !isDisabled && preferences.textContact;
  return <StyledRoot>
    <div className={"form"}>
      <Grid container sx={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column"
      }}>
        <Grid>
          <FormControl component="fieldset">
            <FormGroup>
              {/* <Typography>May we contact you by Phone?</Typography>
               <div style={{ textAlign: "center" }}>
                <Typography className={"typo"}>No</Typography>
                <FormControlLabel
                  control={
                    <GreenSwitch
                      disabled={submitting}
                      checked={preferences.phone}
                      onChange={handleChange}
                      name="phone"
                    />
                  }
                  label="Yes"
                  style={{ margin: "-46px 0px 0px 20px" }}
                />
               </div> */}
              <Typography>{t("profile.mayWeText")}</Typography>
              <Tooltip title={isChecked ? t("profile.textMessageWarning") : ""} disableHoverListener={!isChecked} arrow>
              <div style={{
                  textAlign: "center"
                }}>
                <Typography className={"typo"}>No</Typography>
                <FormControlLabel control={<GreenSwitch disabled={initialProfile.cellPhone === "" || initialProfile.cellPhone === undefined ? true : submitting} checked={initialProfile.cellPhone === "" || initialProfile.cellPhone === undefined ? false : preferences.textContact} onChange={handleChange} name="textContact" />} label={t("home.yesButton")} style={{
                    margin: "-46px 0px 0px 20px"
                  }} />
              </div>
              </Tooltip>
              <Typography>{t("profile.mayWeEmail")}</Typography>
              <div style={{
                textAlign: "center"
              }}>
                <Typography className={"typo"}>No</Typography>
                <FormControlLabel control={<GreenSwitch disabled={submitting} checked={preferences.emailContact} onChange={handleChange} name="emailContact" />} label={t("home.yesButton")} style={{
                  margin: "-46px 0px 0px 20px"
                }} />
              </div>
            </FormGroup>
          </FormControl>
        </Grid>
        <Grid>
          {submitting === false ? <Button type="submit" size="small" variant="contained" color="primary" disabled={submitting} className={"submit"}
          // style={{ width: 240, height: 50 }}
          // style={{width:100,height:35}}
          style={{
            height: 35
          }} startIcon={<CheckIcon />} onClick={() => onSubmit()}>
              {t("profile.update")}
            </Button> : <SaveLoader />}
        </Grid>
      </Grid>
    </div>
  
    </StyledRoot>;
};
EditPreferences.propTypes = {
  profile: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  initialProfile: PropTypes.object.isRequired
};
export default EditPreferences;
