import React, { useState } from "react";
import { styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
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
const EditRemoteStart = ({
  vehicle,
  carouselIndex,
  saveUpdates,
  submitting
}) => {
  const {
    t
  } = useTranslation();
  const [preferences, setPreferences] = useState({
    remoteStart: vehicle[carouselIndex].remoteStart
  });
  const handleChange = event => {
    setPreferences({
      ...preferences,
      [event.target.name]: event.target.checked
    });
  };
  const onSubmit = () => {
    let newData = {
      ...vehicle[carouselIndex],
      ...preferences
    };
    saveUpdates(newData);
  };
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
              <Typography>{t("profile.haveRemoteStart")}</Typography>
              <div style={{
                textAlign: "center"
              }}>
                <Typography className={"typo"}>No</Typography>
                <FormControlLabel control={<GreenSwitch disabled={submitting} checked={preferences.remoteStart} onChange={handleChange} name="remoteStart" />} label={t("home.yesButton")} style={{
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
        <Grid style={{
          padding: 10,
          textAlign: "center"
        }}>
          <RedTextTypography>
            * {t("profile.haveRemoteStart")}
          </RedTextTypography>
        </Grid>
      </Grid>
    </div>
  
    </StyledRoot>;
};
EditRemoteStart.propTypes = {
  vehicle: PropTypes.array.isRequired,
  saveUpdates: PropTypes.func.isRequired,
  submitting: PropTypes.bool.isRequired,
  carouselIndex: PropTypes.number
};
export default EditRemoteStart;
