import * as apiUtils from "./apiUtils";
const baseUrl = process.env.API_URL + "/Devices/";

export function getDevices(ClientId) {
  return apiUtils
    .get(`${baseUrl}${ClientId}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}
