import React from "react";
import { useTranslation } from "react-i18next";
import CardBuilder from "./CardBuilder";

import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";

function GeneralInfo() {
  const theme = useTheme();
  const isXtraSmall = useMediaQuery(theme.breakpoints.down('sm'));
  const { t } = useTranslation();
  const generalVideoList = [
    {
      cardTitle: t("resources.installCard"),
      description: t("resources.installDesc"),
      videoURL: t("resources.installURL"),
    },
    {
      cardTitle: t("resources.dosAndDontsCard"),
      description: t("resources.dosAndDontsDesc"),
      videoURL: t("resources.dosAndDontsURL"),
    },
    {
      cardTitle: t("resources.foodWarningCard"),
      description: t("resources.foodWarningDesc"),
      videoURL: t("resources.foodWarningURL"),
    },
  ];

  return <>
    <Grid item>
      <Typography variant="h4" style={{ paddingBottom: 10 }}>
        {t("resources.generalInfoHeader")}
      </Typography>
    </Grid>
    <Grid item>
      <Grid
        container
        direction="row"
        justifyContent={isXtraSmall ? "center" : "flex-start"}
      >
        <CardBuilder videoItems={generalVideoList} />
        
      </Grid>
    </Grid>
  </>;
}

export default GeneralInfo;