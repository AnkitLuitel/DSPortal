import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import Grid from "@mui/material/Grid";
import { PageLoader } from "@/_components";
import Button from "@mui/material/Button";
import CloseIcon from "@mui/icons-material/Close";

import makeStyles from "@mui/styles/makeStyles";
import withStyles from "@mui/styles/withStyles";

const CustomButton = withStyles({
  root: {
    minWidth: 10,
    borderRadius: 5,
    backgroundColor: "#d1495b",
    color: "#fff",
    "&:hover": {
      backgroundColor: "#d1495b",
    },
  },
})(Button);

const useStyles = makeStyles((theme) => ({
  pdfContainer: {
    [theme.breakpoints.up("sm")]: { width: "100vw", height: "33vw" },
  },
  pdfObj: {
    [theme.breakpoints.up("sm")]: { width: "90%", height: "100%" },
  },
  headerGrid: {
    [theme.breakpoints.up("sm")]: { paddingTop: 10, paddingBottom: 20 },
    [theme.breakpoints.down("sm")]: { paddingTop: 10, paddingBottom: 10 },
  },
}));

function ViewCompleted({ handleClose, selectedCompleted }) {
  const [pdfSource, setPdfSource] = useState();
  const classes = useStyles();

  useEffect(() => {
    if (selectedCompleted !== null && selectedCompleted !== undefined) {
      setPdfSource(selectedCompleted);
    } else {
      setPdfSource("");
    }
  }, [selectedCompleted]);

  return (
    <div style={{ width: "900px" }}>
      <Grid container direction="column" alignItems="center">
        <Grid
          container
          item
          direction="row"
          className={classes.headerGrid}
          justifyContent="flex-end"
          xs={12}
        >
          {pdfSource ? (
            <Grid
              container
              direction="row"
              justifyContent="flex-end"
              alignItems="flex-start"
              className={classes.pdfContainer}
            >
              <object
                type="application/pdf"
                data={`${pdfSource}#navpanes=0`}
                // width="900"
                // height="1100"
                className={classes.pdfObj}
              ></object>
              <CustomButton
                variant="contained"
                startIcon={
                  <CloseIcon style={{ fontSize: "1.5em", marginLeft: 13 }} />
                }
                style={{ width: 36, height: 36, marginLeft: 10 }}
                onClick={() => handleClose()}
              />
            </Grid>
          ) : (
            <Grid
              container
              direction="row"
              justifyContent="center"
              style={{ marginTop: 50 }}
            >
              <PageLoader />
            </Grid>
          )}
        </Grid>
      </Grid>
    </div>
  );
}

ViewCompleted.propTypes = {
  selectedCompleted: PropTypes.string,
  handleClose: PropTypes.func.isRequired,
  fileName: PropTypes.string,
};

export default ViewCompleted;
