import React from "react";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import ErrorIcon from "@mui/icons-material/Error";
import { useTranslation } from "react-i18next";
import makeStyles from "@mui/styles/makeStyles";
import Typography from "@mui/material/Typography";

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    [theme.breakpoints.only("sm")]: { padding: theme.spacing(2) },
    [theme.breakpoints.down("sm")]: { paddingTop: theme.spacing(2) },
  },
  paper: {
    maxWidth: 400,
    [theme.breakpoints.down("md")]: { maxWidth: "100%" },
    // [theme.breakpoints.up("md")]: { padding: theme.spacing(4) },
    // [theme.breakpoints.down("md")]: { padding: theme.spacing(2) },
  },
  customIconUnauth: {
    color: "#1c355e",
    height: 200,
    width: 200,
    opacity: 0.1,
  },
  customTypoUnauth: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -180,
  },
  paperNoData: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 320,
    width: 320,
  },
  paperUpdate: {
    padding: theme.spacing(2),
    textAlign: "left",
    height: 320,
    width: 320,
  },
  customTypoUpdate: {
    textAlign: "center",
    zIndex: 10,
    fontSize: 20,
    marginTop: -150,
  },
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
    textAlign: "center",
    color: "rgb(28, 53, 94)",
  },
}));


const UnauthorizedCard = () => {

  const { t } = useTranslation();
  const classes = useStyles();


  return (
    <Container sx={{ marginTop: "50px" }}>
      <Grid
        container
        direction="column"
        justifyContent="center"
        alignItems="center"
      >
        <Paper className={classes.paperNoData} elevation={2}>
          <Grid container direction="column">
            <Grid item>
              <Typography className={classes.cardHeader}>
                {t("registration.unAuthorized")}
              </Typography>
            </Grid>
            <Grid item style={{ marginTop: 4, textAlign: "center" }}>
              <ErrorIcon className={classes.customIconUnauth} />
              <Typography className={classes.customTypoUnauth}>
                {t("registration.unAuthorizedMsg")}
              </Typography>
            </Grid>

            <Grid
              container
              alignItems="center"
              justifyContent="center"
              direction="column"
              mt={2}
            >
              <Grid item>
                <Button
                  type="submit"
                  size="small"
                  variant="contained"
                  color="primary"
                  // disabled={submitting}
                  className={classes.submit}
                  // style={{ width: 240, height: 50 }}
                >
                  (800) 634-3077
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    </Container>
  );
};

export default UnauthorizedCard;