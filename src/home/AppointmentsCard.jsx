import React from "react";
import { styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { langConversionHelper } from "@/_helpers";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import NearMeIcon from "@mui/icons-material/NearMe";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const BlueTextTypography = styled(Typography)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    color: "#00798c",
    fontWeight: 600
  }
}, theme)));
const componentStyles = () => ({
  customIcon: {
    color: "#76bc21",
    height: 90,
    width: 90,
    opacity: 0.2
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 16,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)"
  },
  customTypo2: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 36,
    marginTop: -10,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)"
  },
  labelHolder: {
    textAlign: "left",
    paddingTop: 4
  },
  labelTypo: {
    fontSize: 20,
    fontWeight: 600
  },
  labelTypoAlt: {
    fontSize: 14
  },
  buttonUpdate: {
    textTransform: "none"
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
function AppointmentsCard({
  dashboardInfo
}) {
  const {
    t,
    i18n
  } = useTranslation();
  let month = dashboardInfo.appointmentDate.substr(0, dashboardInfo.appointmentDate.indexOf(" "));
  if (i18n.language !== "en") month = langConversionHelper.monthAbbrevConversion(month, i18n.language);
  const date = dashboardInfo.appointmentDate.substr(dashboardInfo.appointmentDate.indexOf(" ") + 1);
  const dirUrl = "https://www.google.com/maps/dir//" + encodeURI(dashboardInfo.address1 + " " + dashboardInfo.address2 + dashboardInfo.city + "," + dashboardInfo.state + " " + dashboardInfo.zip);
  return <StyledRoot>
    <div style={{
      marginTop: 5
    }}>
      <Grid container sx={{
        flexDirection: "row",
        justifyContent: "flex-start"
      }}>
        <Grid size={{
          xs: 4
        }}>
          <InsertInvitationIcon className={"customIcon"} />
          <Typography className={"customTypo"}>{month}</Typography>
          <Typography className={"customTypo2"}>{date}</Typography>
        </Grid>
        <Grid size={{
          xs: 1
        }}>
          <Divider orientation="vertical" style={{
            backgroundColor: "rgba(28,53,94,0.8)",
            marginTop: 3,
            marginLeft: 11,
            width: 2
          }} />
        </Grid>
        <Grid className={"labelHolder"} size={{
          xs: 7
        }}>
          <Typography className={"labelTypo"}>
            {dashboardInfo.appointmentTime}
          </Typography>
          <Typography className={"labelTypo"}>
            {i18n.language.startsWith("en") ? dashboardInfo.appointmentType === "Calibration" ? "Monitoring" : dashboardInfo.appointmentType === "Reinstatement" ? "Installation" : dashboardInfo.appointmentType === "Service" ? "" : dashboardInfo.appointmentType : langConversionHelper.appointmentConversion(dashboardInfo.appointmentType === "Calibration" ? "Monitoring" : dashboardInfo.appointmentType === "Reinstatement" ? "Installation" : dashboardInfo.appointmentType === "Service" ? "" : dashboardInfo.appointmentType, i18n.language)}
          </Typography>
          {dashboardInfo?.deviceType === "IID" || dashboardInfo?.deviceType === "ISA" ? <Typography className={"labelTypoAlt"}>
              {dashboardInfo?.vehYear} {dashboardInfo?.make} {dashboardInfo?.model}
            </Typography> : <Typography className={"labelTypoAlt"}>
              {t("home.PAM")}
            </Typography>}
        </Grid>
        <Grid style={{
          marginTop: 16,
          marginLeft: 16,
          textAlign: "left"
        }} size={{
          xs: 6
        }}>
          <Typography>{t("home.serviceLocation")}</Typography>
        </Grid>
        <Grid style={{
          marginTop: 5
        }} size={{
          xs: 5
        }}>
          {dashboardInfo.address1 === "Mobile Location" ? <></> : <Button size="small" variant="contained" color="secondary" className={"buttonUpdate"} startIcon={<NearMeIcon style={{
            fontSize: "1.2em",
            color: "#76bc21"
          }} />} style={{
            width: 100,
            height: 30
          }} target="_blank" href={dirUrl}>
              {t("home.directions")}
            </Button>}
        </Grid>
        <Grid style={{
          marginLeft: 16,
          textAlign: "left"
        }} size={{
          xs: 12
        }}>
          {dashboardInfo.locationName.split("(")[0].length > 25 ? <BlueTextTypography style={{
            fontSize: 14
          }}>
              {dashboardInfo.locationName.split("(")[0]}
            </BlueTextTypography> : <BlueTextTypography>
              {dashboardInfo.locationName.split("(")[0]}
            </BlueTextTypography>}
        </Grid>
        {dashboardInfo.address1 === "Mobile Location" ? <Grid style={{
          marginLeft: 16,
          textAlign: "left",
          marginTop: 4
        }} size={{
          xs: 12
        }}>
            <BlueTextTypography style={{
            fontSize: 14
          }}>{t("home.mobileLocation")}</BlueTextTypography>
            <BlueTextTypography style={{
            fontSize: 14
          }}>{t("home.weComeToYou")}</BlueTextTypography>
          </Grid> : <>
            <Grid style={{
            marginTop: 4,
            marginLeft: 16,
            textAlign: "left"
          }} size={{
            xs: 12
          }}>
              <BlueTextTypography style={{
              fontSize: 14
            }}>
                {dashboardInfo.address1} {dashboardInfo.address2}
              </BlueTextTypography>
              <BlueTextTypography style={{
              fontSize: 14
            }}>
                {dashboardInfo.city}, {dashboardInfo.state} {dashboardInfo.zip}
              </BlueTextTypography>
            </Grid>
          </>}
      </Grid>
    </div>
  
    </StyledRoot>;
}
AppointmentsCard.propTypes = {
  dashboardInfo: PropTypes.object.isRequired
};
export default AppointmentsCard;
