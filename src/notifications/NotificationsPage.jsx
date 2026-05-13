import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
// import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";

import {
  loadNotifications,
  saveNotifications,
  deleteNotifications,
} from "../_redux/actions/notificationActions";
import { PageLoader } from "@/_components";
import NotificationAccordions from "./NotificationsList";
import NoNotifcations from "./NoNotifications";

import makeStyles from '@mui/styles/makeStyles';
import { toast } from "react-toastify";
import Grid from "@mui/material/Grid";

const useStyles = makeStyles((theme) => ({
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    [theme.breakpoints.up("sm")]: {
      padding: theme.spacing(3),
    },
    [theme.breakpoints.down('sm')]: {
      paddingTop: theme.spacing(3),
      padding: theme.spacing(1),
    },
  },
}));

function NotificationsPage({
  notifications,
  onNotificationsUpdate,
  updateSelectedNav,
  loadNotifications,
  saveNotifications,
  deleteNotifications,
}) {
  const classes = useStyles();
  // const cookies = new Cookies();
  // const user = cookies.get("lifesaferUser");
  const isMountedRef = useRef(null);
  const { t } = useTranslation();
  document.title = "LifeSafer - Notifications";

  useEffect(() => {
    isMountedRef.current = true;
    if (notifications[0].CurrentState === "Undefined") {
      if (isMountedRef.current) {
        loadNotifications().catch((error) => {
          console.log("Loading notifications failed! " + error);
        });
      }
    }

    return () => (isMountedRef.current = false);
  }, []);

  useEffect(() => {
    if (notifications[0].CurrentState !== "Undefined") {
      const unread = notifications.filter(
        (x) => x.NotificationStatus === "Unread"
      ).length;
      onNotificationsUpdate(unread);
    }
  }, [notifications]);

  //Optimistic delete notification
  const handleDeleteNotification = async (notification) => {
    toast.success(t("notifications.deleteToast"));

    let currentData = { NotificationStatus: "Deleted" };
    let newData = {
      ...notification,
      ...currentData,
    };
    try {
      await deleteNotifications(
        newData.notificationID,
        newData,
        notifications.length
      );
    } catch (error) {
      toast.error(t("notifications.updateFailed") + " " + error);
      loadNotifications();
    }
  };

  //Optimistic "read" notification
  const handleReadNotification = async (notification) => {
    let currentData = { NotificationStatus: "Read" };
    let newData = {
      ...notification,
      ...currentData,
    };
    try {
      await saveNotifications(newData.notificationID, newData);
    } catch (error) {
      toast.error(t("notifications.updateFailed") + " " + error);
      loadNotifications();
    }
  };

  return (
    <div className={classes.content}>
      <div className={classes.toolbar} />
      <div>
        {notifications[0].CurrentState === "Undefined" ? (
          <Grid
            container
            direction="row"
            justifyContent="center"
            style={{ marginTop: 50 }}
          >
            <PageLoader />
          </Grid>
        ) : notifications[0].CurrentState !== "None" ? (
          <NotificationAccordions
            notifications={notifications}
            onReadClick={handleReadNotification}
            onDeleteClick={handleDeleteNotification}
          />
        ) : (
          <NoNotifcations updateSelectedNav={updateSelectedNav} />
        )}
      </div>
    </div>
  );
}

NotificationsPage.propTypes = {
  notifications: PropTypes.array.isRequired,
  onNotificationsUpdate: PropTypes.func.isRequired,
  updateSelectedNav: PropTypes.func.isRequired,
  loadNotifications: PropTypes.func.isRequired,
  saveNotifications: PropTypes.func.isRequired,
  deleteNotifications: PropTypes.func.isRequired,
};

function mapStateToProps(state) {
  return {
    notifications: state.notifications,
  };
}

const mapDispatchToProps = {
  loadNotifications,
  saveNotifications,
  deleteNotifications,
};

export default connect(mapStateToProps, mapDispatchToProps)(NotificationsPage);
