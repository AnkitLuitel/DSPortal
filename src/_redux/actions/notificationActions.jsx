import * as types from "./actionTypes";
import * as notificationsApi from "../../_api/notificationsApi";
import { beginApiCall, apiCallError } from "./apiStatusActions";

export function loadNotificationsSuccess(notifications) {
  return { type: types.LOAD_NOTIFICATIONS_SUCCESS, notifications };
}

export function saveNotificationsOptimistic(notification) {
  return { type: types.SAVE_NOTIFICATIONS_OPTIMISTIC, notification };
}

export function deleteNotificationsOptimistic(notification) {
  return { type: types.DELETE_NOTIFICATIONS_OPTIMISTIC, notification };
}

export function deleteNotificationsLastOptimistic(notification) {
  return { type: types.DELETE_NOTIFICATIONS_LAST_OPTIMISTIC, notification };
}

export function loadNotifications() {
  return function (dispatch) {
    dispatch(beginApiCall());
    return notificationsApi
      .getNotifications()
      .then((notifications) => {
        //Remove any stray deleted notifications
        const filteredNotifications = notifications.filter(
          (x) => x.NotificationStatus !== "Deleted"
        );
        if (filteredNotifications.length === 0) {
          dispatch(loadNotificationsSuccess([{ CurrentState: "None" }]));
        } else {
          filteredNotifications.sort(
            ({ notificationID: previousID }, { notificationID: currentID }) =>
              currentID - previousID
          );
          dispatch(loadNotificationsSuccess(filteredNotifications));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function deleteNotifications(id, params, notifyCount) {
  return function (dispatch) {
    if (notifyCount === 1) {
      dispatch(deleteNotificationsLastOptimistic([{ CurrentState: "None" }]));
    } else {
      dispatch(deleteNotificationsOptimistic(params));
    }
    dispatch(beginApiCall());
    return notificationsApi.updateNotifications(id, params.NotificationStatus);
  };
}

export function saveNotifications(id, params) {
  return function (dispatch) {
    dispatch(saveNotificationsOptimistic(params));
    dispatch(beginApiCall());
    return notificationsApi.updateNotifications(id, params.NotificationStatus);
  };
}
