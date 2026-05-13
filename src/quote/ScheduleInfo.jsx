import React, { useState } from "react";
import Grid from "@mui/material/Grid";
import makeStyles from "@mui/styles/makeStyles";
import Typography from "@mui/material/Typography";
import { GreenButton } from "../_helpers/customMUI";
import CheckedGreenIcon from "../_images/Checked_green_icon.png";
import ScheduleNow from "../quote/appointments/ScheduleNow";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

const useStyles = makeStyles((theme) => ({
  scheduleParent: {
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(2),
    },
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
}));

const Schedule = ({ setStep, potentionInfoClient }) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const [scheduleOpen, setScheduleOpen] = useState();

  const handleScheduleAppointment = () => {
    setStep("Schedule");
    setScheduleOpen(true);
  };

  const deviceTypeMap = {
    IID: "Ignition Interlock",
    PAM: "Portable Alcohol Monitor",
    ISA: "Intelligent Speed Assistance",
  };

  function getDeviceTypeName(deviceTypeCode) {
    return deviceTypeMap[deviceTypeCode] || "Unknown Device";
  }

  return (
    <Grid
      sx={{
        display: "flex",
        justifyContent: "center",
      }}
    >
      {scheduleOpen ? (
        <Grid>
          <ScheduleNow
            setStep={setStep}
            setScheduleOpen={setScheduleOpen}
            potentionInfoClient={potentionInfoClient}
          />
        </Grid>
      ) : (
        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            maxWidth: {xs: "100%", sm: "440px"},
          }}
        >
          <Grid className={classes.scheduleParent}>
            <Grid container direction="column">
              <Grid item>
                <Grid
                  container
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Grid item>
                    <img
                      src={CheckedGreenIcon}
                      alt="Schedule"
                      style={{ width: "auto", height: "100px" }}
                    />
                  </Grid>

                  <Grid item>
                    <Typography
                      className={classes.cardHeader}
                      style={{
                        fontSize: 24,
                        fontWeight: "bold",
                        textAlign: "center",
                      }}
                    >
                      {t("quote.scheduleInstallation")}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    style={{
                      marginTop: "4px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      width: "100%",
                      gap: "4px",
                      paddingX: "32px",
                      flexDirection: "column",
                    }}
                  >
                    <Grid sx={{ marginTop: "7px", width: "100%" }}>
                      <Typography
                        sx={{
                          fontSize: "16px",
                          marginBottom: "40px",
                          textAlign: "center",
                        }}
                      >
                        {t("quote.scheduleInfoDescription1", {
                          deviceType: getDeviceTypeName(
                            potentionInfoClient?.deviceType,
                          )?.toLowerCase(),
                        })}
                        <br />
                        {t("quote.scheduleInfoDescription2")}
                      </Typography>
                    </Grid>

                    <GreenButton
                      size="small"
                      variant="contained"
                      onClick={handleScheduleAppointment}
                      sx={{
                        width: "100%",
                        height: "40px !important",
                        color: "rgb(28, 53, 94) !important",
                        fontWeight: 500,
                        fontSize: "15px",
                        maxWidth: "400px",
                      }}
                      color="primary"
                    >
                      {t("quote.scheduleAppointment")}
                    </GreenButton>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}
    </Grid>
  );
};

Schedule.propTypes = {
  setStep: PropTypes.func,
  potentionInfoClient: PropTypes.object,
};

export default Schedule;
