import * as apiUtils from "./apiUtils";
const baseUrl = process.env.API_URL + "/dashboard/";
//const devUrl = process.env.API_URL;

export function getNextPayment(ClientId) {
  return apiUtils
    .get(`${baseUrl}GetPayment/${ClientId}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getNextAppointment(ClientId) {
  return (
    apiUtils
      .get(`GetAppointment/?ClientId=${ClientId}`) //Local
      //.get(`${baseUrl}GetAppointment/?ClientId=${ClientId}`) //Api
      .then(apiUtils.handleResponse)
      .catch(apiUtils.handleError)
  );
}

export function getHelp(ClientId) {
  return apiUtils
    .get(`${baseUrl}GetHelp/${ClientId}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}
