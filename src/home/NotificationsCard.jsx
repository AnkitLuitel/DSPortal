import React from "react";
import { styled } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";
import PropTypes from "prop-types";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ForwardIcon from "@mui/icons-material/Forward";
import { styledSlots, resolveStyledSlots } from "../_helpers/styledSlots";
const CustomButton = styled(Button)(({
  theme
}) => styledSlots(resolveStyledSlots({
  root: {
    padding: 0,
    borderRadius: 0,
    textTransform: "none"
  },
  label: {
    padding: 0
  }
}, theme)));
const componentStyles = () => ({
  root: {
    display: "flex",
    flexGrow: 1
  },
  cardTiles: {
    width: 288,
    height: 56,
    marginTop: 10
  },
  unreadDiv: {
    minWidth: 10,
    height: 56
  },
  notifyHeader: {
    fontWeight: 600,
    color: "#1c355e",
    fontSize: 14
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
function NotificationsCard({
  notifications
}) {
  const countryCode = sessionStorage.getItem("LSCountryCode");
  return <StyledRoot>
    <>
      {notifications.sort(({
        id: previousID
      }, {
        id: currentID
      }) => currentID - previousID).slice(0, 3) //Only want the first 3
      .map(notification => {
        let dateParts = notification.notificationDT.split(" ");
        let displayDate = countryCode === "AU" ? `${dateParts[1]} ${dateParts[0]}` : `${dateParts[0]} ${dateParts[1]}`;
        let notificationBody = notification?.notificationBody?.replace(/\\n/g, "<br />");
        return <CustomButton component={RouterLink} to="notifications" key={notification.notificationID} variant="contained" color="secondary" className={"cardTiles"}>
              {notification.NotificationStatus === "Unread" ? <div className={"unreadDiv"} style={{
            backgroundColor: "#6da9b3"
          }}>
                  <span>&nbsp;</span>
                </div> : <div className={"unreadDiv"}>
                  <span>&nbsp;</span>
                </div>}
              <div className={"root"}>
                <Grid container sx={{
              flexDirection: "column",
              justifyContent: "flex-start"
            }}>
                  <Grid style={{
                height: 20,
                paddingLeft: 8
              }}>
                    <Grid container sx={{
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "center"
                }}>
                      <Grid style={{
                    textAlign: "left"
                  }} size={{
                    xs: 9
                  }}>
                        <Typography className={"notifyHeader"} dangerouslySetInnerHTML={{
                      __html: notification?.notificationSubject?.length > 25 ? notification?.notificationSubject?.slice(0, 25) + "..." : notification?.notificationSubject
                    }} />
                      </Grid>
                      <Grid size={{
                    xs: 3
                  }}>
                        <Typography style={{
                      fontSize: 14
                    }}>
                          {displayDate}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid style={{
                height: 36,
                textAlign: "left",
                paddingLeft: 8,
                overflow: "hidden"
              }}>
                    <Grid container sx={{
                  flexDirection: "row",
                  justifyContent: "center"
                }}>
                      <Grid style={{
                    textAlign: "left"
                  }} size={{
                    xs: 9
                  }}>
                        <Typography style={{
                      fontSize: 12
                    }} dangerouslySetInnerHTML={{
                      __html: notificationBody
                    }} />
                      </Grid>
                      <Grid style={{
                    textAlign: "center",
                    paddingTop: 6
                  }} size={{
                    xs: 3
                  }}>
                        <ForwardIcon style={{
                      color: "#1c355e"
                    }} />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </div>
            </CustomButton>;
      })}
    </>
  
    </StyledRoot>;
}
NotificationsCard.propTypes = {
  notifications: PropTypes.array.isRequired,
  sort: PropTypes.func
};
export default NotificationsCard;
