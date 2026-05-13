import React from "react";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import NotificationsIcon from "@mui/icons-material/Notifications";
import Dashboard from "@mui/icons-material/Dashboard";

const useStyles = makeStyles((theme) => ({
  paper: {
    padding: theme.spacing(2),
    textAlign: "center",
    height: 320,
    width: 280,
  },
  customIcon: {
    color: "#1c355e",
    height: 240,
    width: 240,
    opacity: 0.1,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 24,
    marginTop: -160,
  },
  customButton: {
    marginTop: 90,
  },
}));

function NoNotifications({ updateSelectedNav }) {
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <Grid container direction="row" justifyContent="center">
      <Grid item>
        <Paper className={classes.paper} elevation={2}>
          <NotificationsIcon className={classes.customIcon} />
          <Typography className={classes.customTypo}>
            {t("home.noNotifications")}
          </Typography>
          <Button
            component={RouterLink}
            to=""
            size="medium"
            variant="outlined"
            color="primary"
            startIcon={<Dashboard />}
            className={classes.customButton}
            onClick={() => {
              updateSelectedNav("/");
            }}
          >
            {t("notifications.dashboardButton")}
          </Button>
        </Paper>
      </Grid>
    </Grid>
  );
}

NoNotifications.propTypes = {
  updateSelectedNav: PropTypes.func.isRequired,
};

export default NoNotifications;
