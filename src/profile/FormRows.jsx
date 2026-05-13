import React from "react";

import withStyles from '@mui/styles/withStyles';
import makeStyles from '@mui/styles/makeStyles';
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";

import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

const CustomButton = withStyles({
  root: {
    minWidth: 10,
    borderRadius: 45,
  },
})(Button);

const useStyles = makeStyles((theme) => ({
  hideSmItem: { [theme.breakpoints.down('sm')]: { display: "none" } },
  showXsItem: {
    [theme.breakpoints.up("sm")]: { display: "none" },
    [theme.breakpoints.down('sm')]: { fontSize: 12 },
  },
}));

const FormRows = ({ items, editClick }) =>
  items.map(({ label, info, info2, editable }, i) => {
    const classes = useStyles();
    return (
      <Grid item xs={12} style={{ padding: 0 }} key={i}>
        <Grid
          container
          item
          xs={12}
          alignItems="center"
          style={{ minHeight: 56 }}
        >
          <Grid item xs={4} className={classes.hideSmItem}>
            <Typography style={{ fontWeight: 600 }}>
              {label === undefined ? "" : label}
            </Typography>
          </Grid>
          <Grid item xs={10} className={classes.showXsItem}>
            <Typography style={{ fontWeight: 600 }}>{label}</Typography>
            <Typography noWrap className={classes.showXsItem}>
              {info}
            </Typography>
            {info2 === "" ? (
              ""
            ) : (
              <Typography noWrap className={classes.showXsItem}>
                {info2}
              </Typography>
            )}
          </Grid>
          <Grid item xs={6} className={classes.hideSmItem}>
            <Typography noWrap>{info}</Typography>
            {info2 === "" ? "" : <Typography noWrap>{info2}</Typography>}
          </Grid>
          <Grid item xs={2} style={{ textAlign: "right" }}>
            {editable === false ? (
              ""
            ) : (
              <CustomButton
                variant="contained"
                color="secondary"
                startIcon={
                  <ArrowForwardIosIcon
                    style={{ fontSize: "1.5em", marginLeft: 15 }}
                  />
                }
                style={{ width: 36, height: 36 }}
                onClick={() => editClick(label)}
              />
            )}
          </Grid>
        </Grid>
        <Divider style={{ backgroundColor: "rgba(28,53,94,0.5)" }} />
      </Grid>
    );
  });

export default FormRows;
