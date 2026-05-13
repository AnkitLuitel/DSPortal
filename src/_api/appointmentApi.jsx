import * as apiUtils from "./apiUtils";
const baseUrl = process.env.API_URL + "/Appointments/";

function normalizeCoordinate(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function getNextAppointment(ClientId) {
  return apiUtils
    .get(`${baseUrl}${ClientId}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function updateAppointment(AppointmentID, params) {
  return apiUtils
    .put(`${baseUrl}Reschedule`, params)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function cancelAppointment(params) {
  return apiUtils
    .put(`${baseUrl}Cancel`, params)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function createAppointment(params) {
  let portalID = { portalID: 2 };
  let newParams = { ...params, ...portalID };
  return apiUtils
    .post(`${baseUrl}NewAppointment`, newParams)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getLocationsWithinRadius(lat, lng, radius, dType, isTest, brand, clientID, serviceId) {
  return apiUtils
    .get(
      `${baseUrl}GetLocations?lat=${lat}&lng=${lng}&radius=${radius}&devicetype=${dType}&isTest=${isTest}&brandIdentifier=${brand}&clientID=${clientID}&serviceId=${serviceId}`
    )
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getInstallLocationsWithinRadius(
  lat,
  lng,
  radius,
  dType,
  test,
  brandIdentifier,
  clientID,
) {
  return apiUtils
    .get(
      `${baseUrl}GetInstallLocations?lat=${lat}&lng=${lng}&radius=${radius}&devicetype=${dType}&IsTest=${test}&brandIdentifier=${brandIdentifier}&clientId=${clientID}`
    )
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getLocation(locationID) {
  return apiUtils
    .get(`${baseUrl}GetLocation?locationID=${locationID}`)
    .then(apiUtils.handleResponse)
    .then((location) => ({
      ...location,
      latitude: normalizeCoordinate(location?.latitude),
      longitude: normalizeCoordinate(location?.longitude),
    }))
    .catch(apiUtils.handleError);
}

export function getServices(locationID, deviceType) {
  return apiUtils
    .get(
      `${baseUrl}GetServices?LocationID=${locationID}&deviceType=${deviceType}`
    )
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getAvailableDates(
  clientID,
  locationID,
  deviceType,
  appointmentType,
  appointmentDate,
  vehicleid=""
) {
  return apiUtils
    .get(
      `${baseUrl}GetAvailableDates/?ClientID=${clientID}&Locationid=${locationID}&deviceType=${deviceType}&appointmenttype=${appointmentType}&appointmentdate=${appointmentDate}&vehicleid=${vehicleid}`
    )
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getAvailableTimes(
  clientID,
  locationID,
  deviceType,
  appointmentType,
  date
) {
  return apiUtils
    .get(
      `${baseUrl}GetAvailableTimes/?ClientID=${clientID}&Locationid=${locationID}&devicetype=${deviceType}&appointmenttype=${appointmentType}&appointmentdate=${date}`
    )
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getPriceQuoteToken(priceQuoteGuid) {
  return apiUtils
    .get(`${baseUrl}GetPriceQuoteToken?priceQuoteGuid=${priceQuoteGuid}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function getPriceQuoteDetails(priceQuoteGuid) {
  return apiUtils
    .get(`${baseUrl}GetPriceQuoteDetails?priceQuoteGuid=${priceQuoteGuid}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}

export function acceptPriceQuote(priceQuoteId) {
  return apiUtils
    .patch(`${baseUrl}AcceptPriceQuote?priceQuoteID=${priceQuoteId}`)
    .then(apiUtils.handleResponse)
    .catch(apiUtils.handleError);
}
