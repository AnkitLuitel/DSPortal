import * as types from "./actionTypes";
import * as devicesApi from "../../_api/devicesApi";
import { beginApiCall, apiCallError } from "./apiStatusActions";

export function loadDevicesSuccess(devices) {
  return { type: types.LOAD_DEVICES_SUCCESS, devices };
}

export function loadDevices(ClientId) {
  return function (dispatch) {
    dispatch(beginApiCall());
    return devicesApi
      .getDevices(ClientId)
      .then((devices) => {
        if (devices.length === 0) {
          dispatch(loadDevicesSuccess([{ CurrentState: "None" }]));
        } else {
          dispatch(loadDevicesSuccess(devices));
        }
      })
      .catch((error) => {
        dispatch(apiCallError(error));
        throw error;
      });
  };
}
