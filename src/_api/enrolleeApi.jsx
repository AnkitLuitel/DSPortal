import * as apiUtils from "./apiUtils";
const baseUrl = process.env.API_URL + "/Enrollment/";

export function getEnrollee(ClientID, UserID) {
  return apiUtils
    .get(`${baseUrl}Load?ClientID=${ClientID}&UserID=${UserID}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function clientSave(saveObj) {
  let portalID = {portalID: 2};
  let newSaveObj = {...saveObj,...portalID};
  return apiUtils
    .post(`${baseUrl}ClientSave`, newSaveObj)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function updateClient(client) {
  let portalID = {portalID: 2};
  let newClientObj = {...client,...portalID};
  return apiUtils
    .put(`${baseUrl}ClientUpdate`, newClientObj)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function updateEnrollee(updateObj) {
  let webUserName = {webUserName: 'ClientPortal'};
  let newUpdateObj = {...updateObj,...webUserName};
  return apiUtils
    .put(`${baseUrl}EnrolleeUpdate`, newUpdateObj)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function scheduleEnrollee(enrollee) {
  return (
    apiUtils
      .put(baseUrl + enrollee.clientId, enrollee)
      //.put(`${baseUrl}ScheduleEnrollee`, enrollee)
      .then(apiUtils.handleResponse)
      .catch(apiUtils.handleError)
  );
}

export function resetProfilePassword(userID, password) {
  return apiUtils
    .post(`${process.env.API_URL}/Users/ResetUserPassword`, {
      userID,
      password,
    })
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getIDData(userId, file) {
  let readerUrl = process.env.API_URL + "/BarCodeReader/";

  return apiUtils
    .postMulti(`${readerUrl}ReadDriverLicense?userId=${userId}`, file)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}
