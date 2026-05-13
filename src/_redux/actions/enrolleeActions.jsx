import * as types from "./actionTypes";
import * as enrolleeApi from "../../_api/enrolleeApi";
import { beginApiCall, apiCallError } from "./apiStatusActions";

// Update Enrollee is in between full API Saves which updates the state of the Enrollee Object
export function enrolleeUpdateSuccess(enrollee) {
  return { type: types.ENROLLEE_UPDATE_SUCCESS, enrollee };
}

export function clientUpdateSuccess(enrollee) {
  return { type: types.CLIENT_UPDATE_SUCCESS, enrollee };
}

export function enrolleeScheduleSucess() {
  return { type: types.ENROLLEE_SCHEDULE_SUCCESS };
}

export function updateEnrollee(enrollee) {
  return function (dispatch) {
    dispatch(enrolleeUpdateSuccess(enrollee));
  };
}

export function loadEnrollee(ClientID, UserID) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return enrolleeApi
      .getEnrollee(ClientID, UserID)
      .then((enrollee) => {
        return enrollee;
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function saveEnrollee(saveObj) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return enrolleeApi
      .clientSave(saveObj)
      .then((returnObj) => {
        return returnObj;
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function clientUpdate(updateObj) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return enrolleeApi
      .updateClient(updateObj)
      .then(() => {
        return enrolleeApi.updateEnrollee(updateObj).then(() => {
          dispatch(clientUpdateSuccess(updateObj));
        });
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}

export function enrolleeUpdate(updateObj) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return (
      enrolleeApi
        .updateEnrollee(updateObj)
        // .then((returnObj) => {
        //   return returnObj;
        // })
        .catch((error) => {
          dispatch(apiCallError(error));
          throw error;
        })
    );
  };
}

export function scheduleEnrollee(scheduleInfo) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return enrolleeApi
      .scheduleEnrollee(scheduleInfo)
      .then(() => {
        dispatch(enrolleeScheduleSucess());
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}
