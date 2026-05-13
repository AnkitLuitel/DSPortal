import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

import makeStyles from "@mui/styles/makeStyles";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import IconButton from "@mui/material/IconButton";
import InfoIcon from "@mui/icons-material/Info";
import Tooltip from "@mui/material/Tooltip";
import { isMobile } from "react-device-detect";
import { utilities } from "../_helpers/utilities";
import { loadCompletedDocument } from "../_api/documentsApi";
import { toast } from "react-toastify";

const useStyles = makeStyles((theme) => ({
  creditCardHolder: {
    width: 50,
    height: 32,
    border: "1px solid #1c355e",
    borderRadius: 4,
  },
  creditCard: {
    paddingTop: 2,
    width: 46,
    height: 28,
  },
  hideSmItem: { [theme.breakpoints.down("sm")]: { display: "none" } },
  showXsItem: {
    [theme.breakpoints.up("sm")]: { display: "none" },
    [theme.breakpoints.down("sm")]: { fontSize: 14 },
  },
  xsFont: {
    [theme.breakpoints.down("sm")]: { fontSize: 14 },
    textAlign: "center",
  },
  alignGridItem: {
    textAlign: "right",
    [theme.breakpoints.only("xl")]: { textAlign: "center" },
    [theme.breakpoints.down("sm")]: { display: "none" },
  },
  xsRowHeight: {
    [theme.breakpoints.up("sm")]: { height: 56 },
    [theme.breakpoints.down("sm")]: { height: 65 },
  },
}));

function CompletedRows({ items, viewClick, downloadingCompletedDoc }) {
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <>
      {items.map(
        (
          { name, make, model, vehYear, beginDT, completedDate, filePath },
          id
        ) => {
          return (
            <div key={id}>
              <Grid
                container
                direction="row"
                alignItems="center"
                className={classes.xsRowHeight}
                style={{
                  background: id % 2 ? "#fafafa" : "white",
                }}
              >
                <Grid item xs={4} sm={3} className={classes.xsFont}>
                  <Typography noWrap>{name}</Typography>
                </Grid>
                <Grid item xs={4} sm={3} className={classes.xsFont}>
                  <Tooltip
                    title={
                      <h3>
                        {name}
                        <br />
                        {t("documents.Completed") + ": " + completedDate}
                        {make === "" ? null : (
                          <>
                            <br />
                            {make + " " + model + " " + vehYear}
                          </>
                        )}
                        {beginDT === undefined || beginDT === null ? null : (
                          <>
                            <br />
                            {t("documents.appointment") + ": " + beginDT}
                          </>
                        )}
                      </h3>
                    }
                  >
                    <IconButton size="large">
                      <InfoIcon style={{ color: "#00798c" }} />
                    </IconButton>
                  </Tooltip>
                </Grid>
                <Grid item xs={4} sm={3} className={classes.xsFont}>
                  {isMobile && (
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      style={{ marginTop: 5, fontWeight: 600 }}
                      disabled={downloadingCompletedDoc}
                      onClick={() => {
                        loadCompletedDocument(filePath)
                          .then((result) => {
                            utilities.handlePDFDownload(result, name);
                            toast.success(
                              t("documents.documentDownloadSuccess")
                            );
                          })
                          .catch((error) => {
                            console.error(error);
                            toast.error("Error downloading document");
                          });
                      }}
                    >
                      <PictureAsPdfIcon
                        style={{ marginRight: 5, color: "#d1495b" }}
                      />
                    </Button>
                  )}
                  {!isMobile && (
                    <Button
                      size="small"
                      variant="contained"
                      color="secondary"
                      style={{ marginTop: 5, fontWeight: 600 }}
                      disabled={downloadingCompletedDoc}
                      onClick={() => viewClick(name, filePath)}
                    >
                      <PictureAsPdfIcon
                        style={{ marginRight: 5, color: "#d1495b" }}
                      />
                    </Button>
                  )}
                </Grid>
              </Grid>
            </div>
          );
        }
      )}
    </>
  );
}

CompletedRows.propTypes = {
  items: PropTypes.array.isRequired,
  viewClick: PropTypes.func.isRequired,
  downloadingCompletedDoc: PropTypes.bool.isRequired,
};

export default CompletedRows; // expose the HelloWorld component to other modules
