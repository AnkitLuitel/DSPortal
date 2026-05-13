import React, { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CloseIcon from "@mui/icons-material/Close";
import makeStyles from "@mui/styles/makeStyles";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import AddIcon from "@mui/icons-material/Add";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { GreenButton, BlueButton } from "../../_helpers/customMUI";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { uploadDocument } from "../../_api/documentsApi";
import { toast } from "react-toastify";
import { jsPDF } from "jspdf";

const useStyles = makeStyles(() => ({
  cardHeader: {
    variant: "h1",
    fontSize: 20,
    fontWeight: 600,
  },
}));

const FileUpload = ({ setUploaded, setStep, potentionInfoClient }) => {
  const classes = useStyles();
  const inputRef = useRef(null);
  const { t } = useTranslation();

  const [file, setFile] = useState(null);
  const [uploadAsBlob, setUploadAsBlob] = useState(null);

  const maxFileSize = 10 * 1024 * 1024;

  const handleBack = () => {
    setStep("Info");
  };

  const handleFileChange = (e) => {
    let fileError = false;
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];

      if (
        selectedFile.name.toUpperCase().endsWith(".PDF") ||
        selectedFile.type.slice(0, 6) === "image/"
      ) {
        if (selectedFile.size >= maxFileSize) {
          toast.error(t("fleet.fileSize"));
          fileError = true;
        } else {
          const reader = new FileReader();
          if (selectedFile.type.slice(0, 6) === "image/") {
            reader.onload = (x) => {
              const img = new Image();
              img.src = x.target.result;
              img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);

                const jpegUrl = canvas.toDataURL("image/jpeg");
                const doc = new jsPDF("p", "px", "letter");
                const maxWidth = doc.internal.pageSize.getWidth();
                const maxHeight = doc.internal.pageSize.getHeight();
                const ratio = Math.min(
                  maxWidth / img.width,
                  maxHeight / img.height
                );

                doc.addImage(
                  jpegUrl,
                  "JPEG",
                  0,
                  0,
                  img.width * ratio,
                  img.height * ratio
                );

                const pdfBlob = new Blob([doc.output("blob")], {
                  type: "application/pdf",
                });

                setUploadAsBlob(pdfBlob);
                setFile({
                  imageFile: selectedFile,
                  imageSrc: x.target.result,
                  name: selectedFile.name,
                });
              };
            };
            reader.readAsDataURL(selectedFile);
          } else {
            reader.onload = (x) => {
              setFile({
                imageFile: selectedFile,
                imageSrc: x.target.result,
                name: selectedFile.name,
              });
            };
            reader.readAsDataURL(selectedFile);
          }
        }
      } else {
        toast.error(t("fleet.invalidFile"));
        fileError = true;
      }
    } else {
      fileError = true;
    }

    if (fileError) {
      setFile(null);
      setUploadAsBlob(null);
      inputRef.current.value = "";
    }
  };

  const handleFileUpload = () => {
    const formData = new FormData();

    if (file.imageFile.type.slice(0, 6) === "image/") {
      formData.append(
        "uploadFile",
        uploadAsBlob,
        `${potentionInfoClient.uploadTypeID}.pdf`
      );
    } else {
      formData.append(
        "uploadFile",
        file.imageFile,
        `${potentionInfoClient.uploadTypeID}.pdf`
      );
    }

    uploadDocument(
      potentionInfoClient.userId,
      potentionInfoClient.clientID,
      potentionInfoClient.uploadTypeID,
      formData
    )
      .then((res) => {
        if (!res) {
          toast.error(t("documents.documentUploadFailed"));
        } else {
          toast.success(t("documents.documentUploadSuccess"));
          setUploaded(true);
        }
      })
      .catch((err) => {
        toast.error(t("documents.documentUploadFailed") + " " + err.message);
      });
  };

  const handleRemove = () => {
    setFile(null);
    setUploadAsBlob(null);
    inputRef.current.value = "";
  };

  return (
    <Box maxWidth={420} mx="auto" sx={{ mt: 2 }}>
      {!file ? (
        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Grid>
            <Typography
              className={classes.cardHeader}
              sx={{ fontSize: 24, fontWeight: "bold" }}
            >
              {t('quote.transparentPricingSupport')}
            </Typography>
            <Typography sx={{ fontSize: 16, mt: 1 }}>
              {t('quote.fileUploadDescription')}
            </Typography>
          </Grid>

          <Grid
            sx={{
              mt: 4,
              background: "#ECF5FE",
              textAlign: "center",
              cursor: "pointer",
              p: 1.6,
              width: "100%",
            }}
          >
            <Paper
              elevation={0}
              onClick={() => inputRef.current.click()}
              sx={{ position: "relative", borderRadius: 2 }}
            >
              <svg
                width="100%"
                height="100%"
                style={{ position: "absolute", top: 0, left: 0 }}
              >
                <rect
                  x="1"
                  y="1"
                  width="calc(100% - 2px)"
                  height="calc(100% - 2px)"
                  rx="4"
                  ry="4"
                  fill="none"
                  stroke="#336BBD"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                />
              </svg>

              <Grid
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  p: 2,
                }}
              >
                <Grid
                  sx={{
                    background: "#336BBD",
                    borderRadius: "50%",
                    width: 30,
                    height: 30,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  <AttachFileIcon sx={{ color: "#fff" }} />
                  <AddIcon
                    sx={{
                      position: "absolute",
                      bottom: -1,
                      right: 2,
                      fontSize: 16,
                      color: "#fff",
                    }}
                  />
                </Grid>
                <Typography color="#336BBD" fontWeight={600}>
                  {t('quote.chooseFileUpload')}
                </Typography>
              </Grid>

              <input
                ref={inputRef}
                type="file"
                accept=".pdf,image/*"
                hidden
                onChange={handleFileChange}
              />
            </Paper>
          </Grid>

          <BlueButton
            sx={{ mt: 4, minWidth: 110, height: "40px !important" }}
            onClick={handleBack}
            startIcon={<ArrowBackIcon />}
          >
            {t('documents.goBack')}
          </BlueButton>
        </Grid>
      ) : (
        <Grid
          sx={{
            display: "flex",
            justifyContent: "center",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Grid>
            <Typography
              className={classes.cardHeader}
              sx={{ fontSize: 24, fontWeight: "bold" }}
            >
              {t('quote.transparentPricingSupport')}
            </Typography>
            <Typography sx={{ fontSize: 16, mt: 1 }}>
             {t('quote.fileUploadDescription')}
            </Typography>
          </Grid>

          <Grid  sx={{
                mt: 4,
                background: "#ECF5FE",
                textAlign: "center",
                cursor: "pointer",
                p: 1.6,
                width: "100%",
              }}>
            <Paper
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                p: 2,
                borderRadius: 2,
                backgroundColor: "#fff",
              }}
              elevation={0}
            >
              <Box display="flex" alignItems="center" gap={1}>
                <DescriptionOutlinedIcon sx={{ color: "#336BBD" }} />
                <Typography sx={{overflowWrap: "anywhere"}}>{file.name}</Typography>
              </Box>
              <IconButton onClick={handleRemove}>
                <CloseIcon />
              </IconButton>
            </Paper>
          </Grid>

          <GreenButton
            sx={{ mt: 4, minWidth: 110, height: "40px !important" }}
            onClick={handleFileUpload}
            startIcon={<FileUploadIcon />}
          >
            {t('registration.upload')}
          </GreenButton>

          <Button
            sx={{ mt: 4, fontWeight: "bold", color: "#1c355e" }}
            onClick={handleRemove}
            startIcon={<ArrowBackIcon />}
          >
            {t("payments.goBack")}
          </Button>
        </Grid>
      )}
    </Box>
  );
};

FileUpload.propTypes = {
  setUploaded: PropTypes.func,
  setStep: PropTypes.func,
  potentionInfoClient: PropTypes.object,
};

export default FileUpload;
