import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { langConversionHelper } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";

import InsertInvitationIcon from "@mui/icons-material/InsertInvitation";
import NearMeIcon from "@mui/icons-material/NearMe";

const BlueTextTypography = withStyles({
  root: {
    color: "#00798c",
    fontWeight: 600,
  },
})(Typography);

const useStyles = makeStyles(() => ({
  customIcon: {
    color: "#76bc21",
    height: 90,
    width: 90,
    opacity: 0.2,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 16,
    marginTop: -84,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  customTypo2: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 36,
    marginTop: -10,
    fontWeight: 600,
    textShadow: "1px 3px 2px rgba(28,53,94,.4)",
  },
  labelHolder: {
    textAlign: "left",
    paddingTop: 4,
  },
  labelTypo: {
    fontSize: 20,
    fontWeight: 600,
  },
  labelTypoAlt: {
    fontSize: 14,
  },
  buttonUpdate: {
    textTransform: "none",
  },
}));

function AppointmentsCard({ dashboardInfo }) {
  const classes = useStyles();
  const { t, i18n } = useTranslation();
  let month = dashboardInfo.appointmentDate.substr(
    0,
    dashboardInfo.appointmentDate.indexOf(" ")
  );
  if (i18n.language !== "en")
    month = langConversionHelper.monthAbbrevConversion(month, i18n.language);
  const date = dashboardInfo.appointmentDate.substr(
    dashboardInfo.appointmentDate.indexOf(" ") + 1
  );
  const dirUrl =
    "https://www.google.com/maps/dir//" +
    encodeURI(
      dashboardInfo.address1 +
        " " +
        dashboardInfo.address2 +
        dashboardInfo.city +
        "," +
        dashboardInfo.state +
        " " +
        dashboardInfo.zip
    );

  return (
    <div style={{ marginTop: 5 }}>
      <Grid container direction="row" justifyContent="flex-start">
        <Grid item xs={4}>
          <InsertInvitationIcon className={classes.customIcon} />
          <Typography className={classes.customTypo}>{month}</Typography>
          <Typography className={classes.customTypo2}>{date}</Typography>
        </Grid>
        <Grid item xs={1}>
          <Divider
            orientation="vertical"
            style={{
              backgroundColor: "rgba(28,53,94,0.8)",
              marginTop: 3,
              marginLeft: 11,
              width: 2,
            }}
          />
        </Grid>
        <Grid item xs={7} className={classes.labelHolder}>
          <Typography className={classes.labelTypo}>
            {dashboardInfo.appointmentTime}
          </Typography>
          <Typography className={classes.labelTypo}>
            {i18n.language.startsWith("en")
              ? dashboardInfo.appointmentType === "Calibration"
                ? "Monitoring"
                : dashboardInfo.appointmentType === "Reinstatement"
                ? "Installation"
                : dashboardInfo.appointmentType === "Service"
                ? ""
                : dashboardInfo.appointmentType
              : langConversionHelper.appointmentConversion(
                  dashboardInfo.appointmentType === "Calibration"
                    ? "Monitoring"
                    : dashboardInfo.appointmentType === "Reinstatement"
                    ? "Installation"
                    : dashboardInfo.appointmentType === "Service"
                    ? ""
                    : dashboardInfo.appointmentType,
                  i18n.language
                )}
          </Typography>
          {(dashboardInfo?.deviceType === "IID" || dashboardInfo?.deviceType === "ISA") ? (
            <Typography className={classes.labelTypoAlt}>
              {dashboardInfo?.vehYear} {dashboardInfo?.make} {dashboardInfo?.model}
            </Typography>
          ) : (
            <Typography className={classes.labelTypoAlt}>
              {t("home.PAM")}
            </Typography>
          )}
        </Grid>
        <Grid
          item
          xs={6}
          style={{ marginTop: 16, marginLeft: 16, textAlign: "left" }}
        >
          <Typography>{t("home.serviceLocation")}</Typography>
        </Grid>
        <Grid item xs={5} style={{ marginTop: 5 }}>
          {dashboardInfo.address1 === "Mobile Location" ? (
            <></>
          ) : (
            <Button
              size="small"
              variant="contained"
              color="secondary"
              className={classes.buttonUpdate}
              startIcon={
                <NearMeIcon style={{ fontSize: "1.2em", color: "#76bc21" }} />
              }
              style={{ width: 100, height: 30 }}
              target="_blank"
              href={dirUrl}
            >
              {t("home.directions")}
            </Button>
          )}
        </Grid>
        <Grid item xs={12} style={{ marginLeft: 16, textAlign: "left" }}>
          {dashboardInfo.locationName.split("(")[0].length > 25 ? (
            <BlueTextTypography style={{ fontSize: 14 }}>
              {dashboardInfo.locationName.split("(")[0]}
            </BlueTextTypography>
          ) : (
            <BlueTextTypography>
              {dashboardInfo.locationName.split("(")[0]}
            </BlueTextTypography>
          )}
        </Grid>
        {dashboardInfo.address1 === "Mobile Location" ? (
          <Grid
            item
            xs={12}
            style={{ marginLeft: 16, textAlign: "left", marginTop: 4 }}
          >
            <BlueTextTypography style={{ fontSize: 14 }}>{t("home.mobileLocation")}</BlueTextTypography>
            <BlueTextTypography style={{ fontSize: 14 }}>{t("home.weComeToYou")}</BlueTextTypography>
          </Grid>
        ) : (
          <>
            <Grid
              item
              xs={12}
              style={{ marginTop: 4, marginLeft: 16, textAlign: "left" }}
            >
              <BlueTextTypography style={{ fontSize: 14 }}>
                {dashboardInfo.address1} {dashboardInfo.address2}
              </BlueTextTypography>
              <BlueTextTypography style={{ fontSize: 14 }}>
                {dashboardInfo.city}, {dashboardInfo.state} {dashboardInfo.zip}
              </BlueTextTypography>
            </Grid>
          </>
        )}
      </Grid>
    </div>
  );
}

AppointmentsCard.propTypes = {
  dashboardInfo: PropTypes.object.isRequired,
};

export default AppointmentsCard;
