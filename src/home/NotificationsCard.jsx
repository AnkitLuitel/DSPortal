import React from "react";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import ForwardIcon from "@mui/icons-material/Forward";

const CustomButton = withStyles({
  root: {
    padding: 0,
    borderRadius: 0,
    textTransform: "none",
  },
  label: {
    padding: 0,
  },
})(Button);

const useStyles = makeStyles(() => ({
  root: { display: "flex", flexGrow: 1 },
  cardTiles: {
    width: 288,
    height: 56,
    marginTop: 10,
  },
  unreadDiv: {
    minWidth: 10,
    height: 56,
  },
  notifyHeader: {
    fontWeight: 600,
    color: "#1c355e",
    fontSize: 14,
  },
}));

function NotificationsCard({ notifications }) {
  const classes = useStyles();
  const countryCode = sessionStorage.getItem("LSCountryCode");

  return (
    <>
      {notifications
        .sort(({ id: previousID }, { id: currentID }) => currentID - previousID)
        .slice(0, 3) //Only want the first 3
        .map((notification) => {
          let dateParts = notification.notificationDT.split(" ");
          let displayDate =
            countryCode === "AU"
              ? `${dateParts[1]} ${dateParts[0]}`
              : `${dateParts[0]} ${dateParts[1]}`;
          let notificationBody = notification?.notificationBody?.replace(
            /\\n/g,
            "<br />"
          );
          return (
            <CustomButton
              component={RouterLink}
              to="notifications"
              key={notification.notificationID}
              variant="contained"
              color="secondary"
              className={classes.cardTiles}
            >
              {notification.NotificationStatus === "Unread" ? (
                <div
                  className={classes.unreadDiv}
                  style={{ backgroundColor: "#6da9b3" }}
                >
                  <span>&nbsp;</span>
                </div>
              ) : (
                <div className={classes.unreadDiv}>
                  <span>&nbsp;</span>
                </div>
              )}
              <div className={classes.root}>
                <Grid container direction="column" justifyContent="flex-start">
                  <Grid item style={{ height: 20, paddingLeft: 8 }}>
                    <Grid
                      container
                      direction="row"
                      justifyContent="flex-start"
                      alignItems="center"
                    >
                      <Grid item xs={9} style={{ textAlign: "left" }}>
                        <Typography
                          className={classes.notifyHeader}
                          dangerouslySetInnerHTML={{
                            __html:
                              notification?.notificationSubject?.length > 25
                                ? notification?.notificationSubject?.slice(
                                    0,
                                    25
                                  ) + "..."
                                : notification?.notificationSubject,
                          }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography style={{ fontSize: 14 }}>
                          {displayDate}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid
                    item
                    style={{
                      height: 36,
                      textAlign: "left",
                      paddingLeft: 8,
                      overflow: "hidden",
                    }}
                  >
                    <Grid container direction="row" justifyContent="center">
                      <Grid item xs={9} style={{ textAlign: "left" }}>
                        <Typography
                          style={{ fontSize: 12 }}
                          dangerouslySetInnerHTML={{
                            __html: notificationBody,
                          }}
                        />
                      </Grid>
                      <Grid
                        item
                        xs={3}
                        style={{ textAlign: "center", paddingTop: 6 }}
                      >
                        <ForwardIcon style={{ color: "#1c355e" }} />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </div>
            </CustomButton>
          );
        })}
    </>
  );
}

NotificationsCard.propTypes = {
  notifications: PropTypes.array.isRequired,
  sort: PropTypes.func,
};

export default NotificationsCard;
