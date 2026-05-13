import React from "react";
import { useTranslation } from "react-i18next";

import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const useStyles = makeStyles((theme) => ({
  paperColor: {
    backgroundColor: "rgba(28,53,94, 0.4)",
  },
  paperHeader: {
    height: 56,
    //padding: "8px 6px",
  },
  hideSmItem: { [theme.breakpoints.down('md')]: { display: "none" } },
  hideXsItem: {
    [theme.breakpoints.down('sm')]: { display: "none" },
  },
  typoStyling: {
    color: "#fff",
    fontSize: 20,
    textAlign: "left",
    marginTop: 13,
  },
}));

function NotificationsHeader() {
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <Paper
      classes={{ root: classes.paperColor }}
      className={classes.paperHeader}
      square
    >
      <Grid
        container
        direction="row"
        spacing={0}
        style={{ padding: "0 60px 0 18px" }}
      >
        <Grid item xs={1} />
        <Grid item xs={8} sm={7} md={4} lg={3} xl={2}>
          <Typography color="secondary" className={classes.typoStyling}>
            {t("notifications.typeHeader")}
          </Typography>
        </Grid>
        <Grid item md={4} lg={6} xl={7} className={classes.hideSmItem}>
          <Typography color="secondary" className={classes.typoStyling}>
            {t("notifications.messageHeader")}
          </Typography>
        </Grid>
        <Grid item sm={1} className={classes.hideXsItem}></Grid>
        <Grid item xs={3} md={2} lg={1}>
          <Typography
            color="secondary"
            className={classes.typoStyling}
            style={{ textAlign: "right" }}
          >
            {t("notifications.dateHeader")}
          </Typography>
        </Grid>
      </Grid>
    </Paper>
  );
}

export default NotificationsHeader;
