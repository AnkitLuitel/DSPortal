import * as apiUtils from "./apiUtils";
const baseUrl = process.env.API_URL + "/notifications/";

export function getNotifications() {
  return apiUtils
    .get(`${baseUrl}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function updateNotifications(notificationID, NotificationStatus) {
  return apiUtils
    .put(`${baseUrl}UpdateNotification`, { notificationID, NotificationStatus })
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}
