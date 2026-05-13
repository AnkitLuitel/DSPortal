/*global txtAddress*/
/*eslint no-undef: "error"*/
import React, { useState, useEffect, useRef,useMemo } from "react";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import Cookies from "universal-cookie";
import { useTranslation } from "react-i18next";
import { utilities } from "@/_helpers";
import { LifeSafer } from "@/_helpers/BrandConstants";

import {
  loadLocationsWithinRadius,
  loadInstallLocationsWithinRadius,
  loadLocation,
} from "../_redux/actions/appointmentActions";
import { RingLoader, GoogleMaps, GoogleMapsLegend } from "@/_components";
import { getLocation as fetchLocation } from "../_api/appointmentApi";

import { useTheme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import Paper from "@mui/material/Paper";
import InputBase from "@mui/material/InputBase";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import useMediaQuery from "@mui/material/useMediaQuery";

import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import StoreIcon from "@mui/icons-material/Store";

const navOptions = {
  enableHighAccuracy: true,
  timeout: 5000,
  maximumAge: 0,
};
const defaultCenter = { lat: 0, lng: 0 };

const useStyles = makeStyles((theme) => ({
  root: { display: "flex", flexGrow: 1 },
  //content: { flexGrow: 1, padding: theme.spacing(6) },
  paper: {
    textAlign: "left",
    height: 40,
    width: 320,
  },
  input: {
    marginLeft: theme.spacing(1),
    width: 210,
  },
  iconButton: {
    padding: 10,
  },
  divider: {
    height: 32,
    margin: 4,
  },
  cardHeader: {
    backgroundColor: "#1c355e",
    color: "#fff",
    paddingLeft: 20,
    // height: 36,
  },
  cardContentImage: {
    width: 60,
    height: 60,
  },
  mapHolder: {
    height: "100%",
    width: "95%",
    [theme.breakpoints.down("md")]: {
      height: 400,
      width: "100%",
      paddingBottom: 20,
    },
  },
  button: {
    marginRight: theme.spacing(1),
  },
  infoWindowButton: {
    margin: theme.spacing(1),
    color: "white",
    backgroundColor: "#76BC21",
  },
  headerStyling: {
    backgroundColor: "#E2E2E2",
    color: "#1C355E",
    fontSize: 20,
    marginTop: 13,
    textAlign: "center",
    width: 320,
  },
  locationsHolder: {
    height: 396,
    overflowY: "scroll",
    overflowX: "hidden",
    width: 320,
  },
  customIcon: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -140,
  },
}));

function AppointmentLocations({
  locations,
  loadLocationsWithinRadius,
  loadInstallLocationsWithinRadius,
  appts,
  handleSelectLocation,
  // loadLocation,
  selectedDevice,
  isInstallAppt,
  profile,
  // selectedDeviceType
}) {
  const classes = useStyles();
  const { t } = useTranslation();
  const [getMap, setGetMap] = useState(false);
  const [markers, setMarkers] = useState([]);
  const [searching, setSearching] = useState(false);
  const isMountedRef = useRef(null);
  const cookies = new Cookies();
  const user = cookies.get("lifesaferUser");
  const brand = cookies.get("lsEnrollmentReferral") || LifeSafer;
  const countryCode = sessionStorage.getItem("LSCountryCode");
  const regionCode = countryCode === "AU" ? "au" : "us";
  const partnerList = [];
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const getUserLocation = async () => {
    // Get Lat/Lng from user's device
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, navOptions);
    });
  };

  // let deviceType=selectedDeviceType===6? "ISA"  : (selectedDeviceType===5 ?  " PAM": "IID");  

  selectedDevice = {
    unitType:selectedDevice,
  }

  // let serviceId=selectedDevice?.unitType==="ISA" ? 396 : (selectedDevice?.unitType==="PAM" ? 290 : 1 ); 

  const serviceId = useMemo(() => {
  const map = { ISA: 396, PAM: 290 };
  return map[selectedDevice?.unitType] ?? 1;
}, [selectedDevice?.unitType]);

  const getLocation = async (address) => {
    try {
      let geocoder = new window.google.maps.Geocoder();
      let response = await geocoder.geocode({
        address: address,
        region: regionCode,
      });
      // use ccTLD for region https://developers.google.com/maps/documentation/javascript/geocoding#GeocodingRegionCodes
      return response;
    } catch (error) {
      console.log(error.response);
      return [];
    }
  };


  useEffect(() => {
    isMountedRef.current = true;

    if (isMountedRef.current) {
      // Set Variables
      let lat = 0;
      let lng = 0;
      defaultCenter.lat = lat;
      defaultCenter.lng = lng;

      // 1. Get Lat/Lng from user's computer/mobile device
      getUserLocation()
        .then((x) => {
          lat = x.coords.latitude;
          lng = x.coords.longitude;

          // 2. Set our Default Center
          defaultCenter.lat = lat;
          defaultCenter.lng = lng;
          // 3. Get locations in the area with lat, lng, deviceType, radius 100
          setMarkers([]);
          if (isInstallAppt === false && profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType) {
            loadLocationsWithinRadius(
              lat,
              lng,
              100,
              selectedDevice.unitType,
              user.isTest,
              brand,
              profile[0]?.clientID,
              // profile[0]?.clientTypeID === 1
              //   ? 1
              //   : profile[0]?.clientTypeID === 5
              //   ? 290
              //   : profile[0]?.clientTypeID === 6
              //   ? 396
              //   : 0
              serviceId
            )
              .catch((error) => {
                console.log("Loading locations near device failed! " + error);
              })
              .finally(() => {
                setGetMap(true);
              });
          } else {
            if (isNaN(lat)) lat = 0;
            if (isNaN(lng)) lng = 0;
            if(profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType){
            loadInstallLocationsWithinRadius(
              lat,
              lng,
              1000,
              selectedDevice.unitType,
              user.isTest,
              brand,
              profile[0]?.clientID,
              partnerList
            )
              .catch((error) => {
                console.log("Loading install locations failed! " + error);
              })
              .finally(() => {
                setGetMap(true);
              });
            }
          }
        })
        .catch((x) => {
          // 1.5. Device Geolocation Unavaible get from current location, or user location
          console.warn(`ERROR(${x.code}): ${x.message}`);
          if (locations[0] !== undefined && locations[0].zip !== undefined) {
            lat = locations[0].latitude;
            lng = locations[0].longitude;

            // 2. Set our Default Center
            defaultCenter.lat = lat;
            defaultCenter.lng = lng;
            // 3. Get locations in the area with lat, lng, deviceType, radius 100
            if (isInstallAppt === false && profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType) {
              loadLocationsWithinRadius(
                lat,
                lng,
                100,
                selectedDevice.unitType,
                user.isTest,
                brand,
                profile[0]?.clientID,
                // profile[0]?.clientTypeID === 1
                //   ? 1
                //   : profile[0]?.clientTypeID === 5
                //   ? 290
                //   : profile[0]?.clientTypeID === 6
                //   ? 396
                //   : 0
                serviceId
              )
                .catch((error) => {
                  console.log(
                    "Loading locations near selected location failed! " + error
                  );
                })
                .finally(() => {
                  setGetMap(true);
                });
            } else {
              if (isNaN(lat)) lat = 0;
              if (isNaN(lng)) lng = 0;
              if(profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType){
              loadInstallLocationsWithinRadius(
                lat,
                lng,
                1000,
                selectedDevice.unitType,
                user.isTest,
                brand,
              profile[0]?.clientID,
                partnerList
              )
                .catch((error) => {
                  console.log("Loading install locations failed! " + error);
                })
                .finally(() => {
                  setGetMap(true);
                });
              }
            }
          } else {
            //setMarkers([]);
            fetchLocation(user.locationID).then((location) => {

              defaultCenter.lat = location.latitude;
              defaultCenter.lng = location.longitude;
              // 3. Get locations in the area with lat, lng, deviceType, radius 100
              if (isInstallAppt === false && profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType) {
                loadLocationsWithinRadius(
                  location.latitude,
                  location.longitude,
                  100,
                  selectedDevice.unitType,
                  user.isTest,
                  brand,
                  profile[0]?.clientID,
                  // profile[0]?.clientTypeID === 1
                  //   ? 1
                  //   : profile[0]?.clientTypeID === 5
                  //   ? 290
                  //   : profile[0]?.clientTypeID === 6
                  //   ? 396
                  //   : 0
                  serviceId
                )
                  .catch((error) => {
                    console.log(
                      "Loading locations near selected location failed! " +
                        error
                    );
                  })
                  .finally(() => {
                    setGetMap(true);
                  });
              } else {
                if (isNaN(location.latitude)) location.latitude = 0;
                if (isNaN(location.longitude)) location.longitude = 0;
                if(profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType){
                loadInstallLocationsWithinRadius(
                  location.latitude,
                  location.longitude,
                  1000,
                  selectedDevice.unitType,
                  user.isTest,
                  brand,
                  profile[0]?.clientID,
                  partnerList
                )
                  .catch((error) => {
                    console.log("Loading install locations failed! " + error);
                  })
                  .finally(() => {
                    setGetMap(true);
                  });
                }
              }
            });

            setGetMap(true);
          }
        });
    }

    return () => (isMountedRef.current = false);
  }, [profile]);

  useEffect(() => {
    if (
      locations[0] !== undefined &&
      locations[0].CurrentState !== "Undefined" && locations[0].CurrentState !== "None"
    ) {
      defaultCenter.lat = locations[0].latitude;
      defaultCenter.lng = locations[0].longitude;
      locations.map((location) => {
        setMarkers((current) => [
          ...current,
          {
            key: location.locationID,
            lat: location.latitude,
            lng: location.longitude,
            title: location.displayName,
            label: "",
            sameDay: location.sameDay,
          },
        ]);
      });
    }
  }, [locations]);

  const handleClear = () => {
    txtAddress.value = "";
  };
  const handleSearch = (e) => {
    let lat = 0;
    let lng = 0;
    e.preventDefault();
    setSearching(true);

    getLocation(txtAddress.value)
      .then((x) => {
        const hasResults = Array.isArray(x?.results) && x.results.length > 0;
        const noResults = !hasResults;
        const isInCountry =
          hasResults &&
          x.results[0].address_components.filter((item) => {
            if (item.short_name === regionCode.toUpperCase())
              if (item.types.indexOf("country") !== -1) return item;
          }).length >= 1;
        if (noResults || !isInCountry) {
          setSearching(false);
        } else if (isInCountry) {
          lat = x.results[0].geometry.location.lat();
          lng = x.results[0].geometry.location.lng();

          // 2. Set our Default Center
          defaultCenter.lat = lat;
          defaultCenter.lng = lng;
          // 3. Get locations in the area with lat, lng, deviceType, radius 100
          setMarkers([]);
          if (isInstallAppt === false && profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType) {
            loadLocationsWithinRadius(
              lat,
              lng,
              100,
              selectedDevice.unitType,
              user.isTest,
              brand,
              profile[0]?.clientID,
              // profile[0]?.clientTypeID === 1
              //   ? 1
              //   : profile[0]?.clientTypeID === 5
              //   ? 290
              //   : profile[0]?.clientTypeID === 6
              //   ? 396
              //   : 0
              serviceId
            )
              .catch((error) => {
                console.log("Loading locations failed! " + error);
              })
              .finally(() => {
                setSearching(false);
              });
          } else {
            if (isNaN(lat)) lat = 0;
            if (isNaN(lng)) lng = 0;
            if (profile[0]?.CurrentState !== "Undefined" && selectedDevice.unitType) {
              loadInstallLocationsWithinRadius(
                lat,
                lng,
                1000,
                selectedDevice.unitType,
                user.isTest,
                brand,
                profile[0]?.clientID,
                partnerList
              )
                .catch((error) => {
                  console.log("Loading install locations failed! " + error);
                })
                .finally(() => {
                  setSearching(false);
                });
            } else {
              setSearching(false);
            }
          }
        } else {
          setSearching(false);
        }
      })
      .catch((error) => {
        console.log(error);
        setSearching(false);
      });
  };
  function getLocDisplayName(oLoc) {
    if (oLoc?.displayName !== undefined) {
      var lName = oLoc?.displayName?.split("(")[0];
      if (appts !== undefined && appts.appt !== undefined) {
        if (appts.appt.LocationID === oLoc?.locationID) {
          lName = oLoc?.displayName + "  (CURRENT)";
        }
      }
    }
    return lName;
  }
  function DisplayLocations(oLocs) {
    return oLocs.map((oLoc) => (
      <Grid
        item
        xs={12}
        style={{ paddingTop: 4, paddingBottom: 4 }}
        key={oLoc.locationID}
      >
        <Card>
          <CardActionArea onClick={() => handleSelectLocation(oLoc)}>
            <Grid
              container
              direction="row"
              alignItems="center"
              className={classes.cardHeader}
            >
              <Grid item xs={10}>
                {/* {getLocDisplayName(oLoc)?.length > 32 ? (
                  <Typography style={{ fontSize: 12 }}>
                    {getLocDisplayName(oLoc)}
                  </Typography>
                ) : (
                  <Typography>{getLocDisplayName(oLoc)}</Typography>
                )} */}
                {/* {getLocDisplayName(oLoc).length > 32 ? (
                  <Typography style={{ fontSize: 12, fontWeight: "bold" }}>
                    {getLocDisplayName(oLoc)}
                  </Typography>
                ) : (
                  <Typography style={{ fontWeight: "bold" }}>
                    {getLocDisplayName(oLoc)}
                  </Typography>
                )}{" "} */}
                {getLocDisplayName(oLoc).length > 32 ? (
                  <Typography style={{ fontSize: 12, fontWeight: "bold" }}>
                    {getLocDisplayName(oLoc)}
                  </Typography>
                ) : (
                  <Typography style={{ fontWeight: "bold" }}>
                    {getLocDisplayName(oLoc)}
                  </Typography>
                )}
              </Grid>
              <Grid item xs={2}>
                <ChevronRightIcon />
              </Grid>
            </Grid>
            <CardContent>
              {oLoc.sameDay === true ? (
                <Grid container direction="row" alignItems="center">
                  <Grid item xs={10}>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="div"
                    >
                      {oLoc.address1 +
                        " " +
                        (oLoc.address2 && oLoc.address2 != "null"
                          ? "\n" + oLoc.address2
                          : "")}
                      <br />
                      {oLoc.city + ", " + oLoc.state + " " + oLoc.zip}
                      <br />
                      {utilities.formatPhoneNumber(oLoc.phone1)}
                    </Typography>
                  </Grid>
                  <Grid item xs={2}>
                    <img
                      className={classes.cardContentImage}
                      src={"./src/_images/SameDayAlt_Sm.png"}
                    />
                  </Grid>
                </Grid>
              ) : (
                <Typography
                  variant="body2"
                  color="textSecondary"
                  component="div"
                >
                  {oLoc.address1 +
                    " " +
                    (oLoc.address2 && oLoc.address2 != "null"
                      ? "\n" + oLoc.address2
                      : "")}
                  <br />
                  {oLoc.city + ", " + oLoc.state + " " + oLoc.zip}
                  <br />
                  {utilities.formatPhoneNumber(oLoc.phone1)}
                </Typography>
              )}
            </CardContent>
          </CardActionArea>
        </Card>
      </Grid>
    ));
  }
  return (
    <Grid container direction="row" className={classes.root}>
      <Grid item xs={12} md={7}>
        <Grid container direction="column">
          {getMap === false ? (
            <Grid item>
              <RingLoader />
            </Grid>
          ) : (
            <Grid item className={classes.mapHolder}>
              <GoogleMaps
                defaultCenter={defaultCenter}
                locationMarkers={markers}
                locations={locations}
                selectedLocation={handleSelectLocation}
              />
              <GoogleMapsLegend />
            </Grid>
          )}
        </Grid>
      </Grid>
      <Grid item xs={12} md={5}>
        <Grid
          container
          direction="column"
          alignItems={isSmall ? "center" : "flex-start"}
        >
          <Grid item xs={12}>
            <Typography>{t("appointments.enterTextBox")}</Typography>
          </Grid>
          <Grid item xs={12}>
            <Paper component="form" className={classes.paper}>
              <Grid container item direction="row">
                <InputBase
                  id="txtAddress"
                  placeholder={t("appointments.search")}
                  inputProps={{ "aria-label": "search on map" }}
                  type="text"
                  inputComponent="input"
                  className={classes.input}
                />
                <IconButton
                  type="submit"
                  className={classes.iconButton}
                  aria-label="search"
                  onClick={handleSearch}
                  size="large"
                >
                  <SearchIcon />
                </IconButton>
                <Divider className={classes.divider} orientation="vertical" />
                <IconButton
                  color="primary"
                  className={classes.iconButton}
                  aria-label="clear"
                  onClick={handleClear}
                  size="large"
                >
                  <ClearIcon />
                </IconButton>
              </Grid>
            </Paper>
          </Grid>

          {getMap === false &&
          searching === false &&
          locations !== undefined &&
          typeof locations !== "undefined" &&
          locations.length === 0 ? (
            <Grid
              item
              style={{ width: 320, marginTop: 20, textAlign: "center" }}
            >
              <StoreIcon className={classes.customIcon} />
              <Typography className={classes.customTypo}>
                {t("appointments.noLocations")}
              </Typography>
            </Grid>
          ) : searching === true ||
            locations === undefined ||
            typeof locations === "undefined" ||
            (locations[0] !== undefined &&
              locations[0].CurrentState !== undefined &&
              locations[0].CurrentState === "Undefined") ? (
            <Grid
              container
              direction="column"
              alignItems="center"
              style={{ width: 320, marginTop: 50 }}
            >
              <Grid item>
                <RingLoader />
              </Grid>
            </Grid>
          ) : locations[0] !== undefined &&
            locations[0].CurrentState !== "None" ? (
            <Grid item xs={12}>
              <Grid container direction="column">
                <Grid item className={classes.headerStyling}>
                  {t("appointments.searchResults")}
                </Grid>
                <Grid
                  container
                  direction="row"
                  className={classes.locationsHolder}
                >
                  {DisplayLocations(locations)}
                </Grid>
              </Grid>
            </Grid>
          ) : (
            <Grid
              item
              style={{ width: 320, marginTop: 20, textAlign: "center" }}
            >
              <StoreIcon className={classes.customIcon} />
              <Typography className={classes.customTypo}>
                {t("appointments.noLocations")}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Grid>
    </Grid>
  );
}

AppointmentLocations.propTypes = {
  appts: PropTypes.object,
  handleSelectLocation: PropTypes.func.isRequired,
  selectedDevice: PropTypes.string,
  locations: PropTypes.array,
  loadLocationsWithinRadius: PropTypes.func,
  loadInstallLocationsWithinRadius: PropTypes.func,
  loadLocation: PropTypes.func,
  isInstallAppt: PropTypes.bool,
  profile: PropTypes.array,
  selectedDeviceType:PropTypes.number,
};

function mapStateToProps(state) {
  return {
    locations: state.locations,
  };
}

const mapDispatchToProps = {
  loadLocationsWithinRadius,
  loadInstallLocationsWithinRadius,
  loadLocation,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(AppointmentLocations);
