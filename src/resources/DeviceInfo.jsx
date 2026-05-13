import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import CardBuilder from "./CardBuilder";

import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

function DeviceInfo({ devices, deviceVideoList }) {
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down('sm'));
  const { t } = useTranslation();

  if (devices[0].CurrentState === "Undefined") return <div></div>;

  let deviceList = devices.map((x) => {
    return x.unitName;
  });

  const filteredVideoList  =
     deviceVideoList.filter((x) => deviceList.includes(x.device));

  return (
    <>
      {filteredVideoList === undefined || filteredVideoList.length === 0 ? (
        <></>
      ) : (
        <>
          <Grid item>
            <Typography variant="h4" style={{ paddingBottom: 10 }}>
              {t("resources.deviceInfoHeader")}
            </Typography>
          </Grid>
          <Grid item>
            <Grid
              container
              direction="row"
              justifyContent={isXtraSmall ? "center" : "flex-start"}
            >
              <CardBuilder videoItems={filteredVideoList} />
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}

DeviceInfo.propTypes = {
  devices: PropTypes.array,
  deviceVideoList: PropTypes.array,
  //map: PropTypes.func,
};

export default DeviceInfo;
