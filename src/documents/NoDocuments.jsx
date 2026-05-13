import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { history } from "@/_helpers";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import AssignmentIcon from "@mui/icons-material/Assignment";
import Dashboard from "@mui/icons-material/Dashboard";

const useStyles = makeStyles((theme) => ({
  paper: {
    padding: theme.spacing(2),
    textAlign: "center",
    height: 320,
    width: 280,
  },
  customIcon: {
    color: "#1c355e",
    height: 240,
    width: 240,
    opacity: 0.1,
  },
  customTypo: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 24,
    marginTop: -160,
  },
  customButton: {
    marginTop: 90,
  },
}));

function NoDocuments() {
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <Grid container direction="row" justifyContent="center">
      <Grid item>
        <Paper className={classes.paper} elevation={2}>
          <AssignmentIcon className={classes.customIcon} />
          <Typography className={classes.customTypo}>
            {t("documents.noDocuments")}
          </Typography>
          <Button
            component={RouterLink}
            to=""
            size="medium"
            variant="outlined"
            color="primary"
            startIcon={<Dashboard />}
            className={classes.customButton}
            onClick={() => {
              history.push("/dashboard");
            }}
          >
            {t("navigation.dashboard")}
          </Button>
        </Paper>
      </Grid>
    </Grid>
  );
}

export default NoDocuments;
